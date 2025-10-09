package tech.zodiac.epicwriter.service;

import java.util.List;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;
import tech.zodiac.epicwriter.repo.ObservationEventRepository;
import tech.zodiac.epicwriter.domain.ObservationEvent;
import tech.zodiac.epicwriter.domain.ObservationEvent.Status;

import java.time.Duration;

@Service
@RequiredArgsConstructor
@Slf4j
public class EpicObservationSender {

    private final EpicAuthService epicAuthService;
    private final RequestWithRetry retryService;
    private final EpicWriteLogService epicWriteLogService;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ObservationEventRepository repo;


    @Value("${epic.fhir-base-url:https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4}")
    private String epicFhirBaseUrl;

    @Value("${epic.client-id:}")
    private String epicClientId;

    public String sendObservationToEpic(String observationJson) {
    List<ObservationEvent> batch = repo.findTop50ByStatusOrderByReceivedAtAsc(Status.PENDING);
    if (batch.isEmpty()) {
        throw new RuntimeException("No pending observations found.");
    }

    ObservationEvent observationEvent = batch.get(0);  // Assuming you're processing the first observation
    String observationId = observationEvent.getObservationId();
        
        try {
            epicWriteLogService.logObservationAttempt(observationId);
            return attemptSend(observationJson);
            
        } catch (HttpStatusCodeException e) {
            int code = e.getStatusCode().value();
            
            // If 401, refresh token and retry once
            if (code == 401) {
                log.info("Got 401, refreshing token and retrying...");
                epicWriteLogService.logAuthFailure("401 Unauthorized for observation " + observationId);
                epicAuthService.refreshToken();
                
                try {
                    epicWriteLogService.logObservationRetry(observationId + " (after token refresh)");
                    return attemptSend(observationJson);

                } catch (Exception retryEx) {
                    log.error("Failed after token refresh", retryEx);
                    epicWriteLogService.logObservationFailure(observationId + " - Failed after token refresh: " + retryEx.getMessage());
                    throw new RuntimeException("Failed after token refresh: " + retryEx.getMessage(), retryEx);
                }
            }
            
            // Handle other errors
            String resp = e.getResponseBodyAsString();
            log.error("Epic POST /Observation {}. Body: {}", code, resp);
            String msg = "Epic error " + code + (resp != null && !resp.isBlank() ? (" | " + cut(resp, 800)) : "");
            epicWriteLogService.logObservationFailure(observationId + " - HTTP " + code + ": " + cut(resp, 200));
            throw new RuntimeException(msg, e);
            
        } catch (Exception e) {
            log.error("Error sending Observation to Epic", e);
            epicWriteLogService.logObservationFailure(observationId + " - " + e.getMessage());
            throw new RuntimeException("Failed to send observation to Epic: " + e.getMessage(), e);
        }
    }

    private String attemptSend(String observationJson) throws Exception {
    List<ObservationEvent> batch = repo.findTop50ByStatusOrderByReceivedAtAsc(Status.PENDING);
    if (batch.isEmpty()) {
        throw new RuntimeException("No pending observations found.");
    }

    ObservationEvent observationEvent = batch.get(0);  // Assuming you're processing the first observation
    String observationId = observationEvent.getObservationId();
        String accessToken = epicAuthService.getAccessToken();

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setAccept(java.util.List.of(MediaType.valueOf("application/fhir+json"))); 
        headers.setContentType(MediaType.valueOf("application/fhir+json"));               
        if (epicClientId != null && !epicClientId.isBlank()) {
            headers.add("Epic-Client-ID", epicClientId);                                 
        }

        HttpEntity<String> request = new HttpEntity<>(observationJson, headers);
        String url = epicFhirBaseUrl + "/Observation";

        // Use retry mechanism for the POST request
        ResponseEntity<String> response = retryService.execute(
            "Epic Observation POST",
            3,  // 3 retries
            Duration.ofSeconds(2),  // 2 second wait
            // onRetry callback
            (attempt, maxRetries) -> {
                if (attempt > 1) {
                    epicWriteLogService.logObservationRetry(observationId + " - attempt " + attempt + "/" + maxRetries);
                }
            },
            // actual request
            () -> restTemplate.exchange(url, HttpMethod.POST, request, String.class)
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            String epicId = null;
            try {
                JsonNode body = response.getBody() != null ? objectMapper.readTree(response.getBody()) : null;
                epicId = body != null ? body.path("id").asText(null) : null;
            } catch (Exception ignore) {}

            if (epicId == null) {
                String loc = null;
                if (response.getHeaders().getLocation() != null) {
                    loc = response.getHeaders().getLocation().toString();
                } else if (response.getHeaders().containsKey("Location")) {
                    loc = response.getHeaders().getFirst("Location");
                }
                if (loc != null && !loc.isBlank()) {
                    int idx = loc.lastIndexOf('/');
                    if (idx >= 0 && idx < loc.length() - 1) {
                        epicId = loc.substring(idx + 1);
                    }
                }
            }

            log.info("Epic Observation POST success: status={}, id={}, location={}",
                    response.getStatusCodeValue(), epicId, response.getHeaders().getFirst("Location"));
            epicWriteLogService.logObservationSuccess(epicId);
            return epicId; 
        }
        
        throw new RuntimeException("Epic rejected the observation: " + response.getStatusCodeValue());
    }

    private String cut(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }
}
