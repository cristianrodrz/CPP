package tech.zodiac.epicwriter.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
@Slf4j
public class EpicObservationSender {

    private final EpicAuthService epicAuthService;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${epic.fhir-base-url:https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4}")
    private String epicFhirBaseUrl;

    @Value("${epic.client-id:}")
    private String epicClientId;

    public String sendObservationToEpic(String observationJson) {
        try {
            return attemptSend(observationJson);
            
        } catch (HttpStatusCodeException e) {
            int code = e.getStatusCode().value();
            
            // If 401, refresh token and retry once
            if (code == 401) {
                log.info("Got 401, refreshing token and retrying...");
                epicAuthService.refreshToken();
                
                try {
                    return attemptSend(observationJson);
                } catch (Exception retryEx) {
                    log.error("Failed after token refresh", retryEx);
                    throw new RuntimeException("Failed after token refresh: " + retryEx.getMessage(), retryEx);
                }
            }
            
            // Handle other errors
            String resp = e.getResponseBodyAsString();
            log.error("Epic POST /Observation {}. Body: {}", code, resp);
            String msg = "Epic error " + code + (resp != null && !resp.isBlank() ? (" | " + cut(resp, 800)) : "");
            throw new RuntimeException(msg, e);
            
        } catch (Exception e) {
            log.error("Error sending Observation to Epic", e);
            throw new RuntimeException("Failed to send observation to Epic: " + e.getMessage(), e);
        }
    }

    private String attemptSend(String observationJson) throws Exception {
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

        ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, request, String.class);

        if (response.getStatusCode().is2xxSuccessful()) {
            JsonNode body = response.getBody() != null ? objectMapper.readTree(response.getBody()) : null;
            String epicId = body != null ? body.path("id").asText(null) : null;
            log.info("Epic Observation POST success: status={}, id={}", response.getStatusCodeValue(), epicId);
            return epicId;
        }
        
        throw new RuntimeException("Epic rejected the observation: " + response.getStatusCodeValue());
    }

    private String cut(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }
}