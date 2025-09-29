package tech.zodiac.epicwriter.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import tech.zodiac.epicwriter.domain.ObservationEvent;
import tech.zodiac.epicwriter.repo.ObservationEventRepository;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class ObservationSyncService {

    private final ObservationEventRepository repo;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Set<String> processedIds = new HashSet<>();

    @Value("${AIDBOX_BASE_URL:http://aidbox:8080}")
    private String aidboxBase;

    @Value("${AIDBOX_TOKEN_URL:http://aidbox:8080/auth/token}")
    private String tokenUrl;

    @Value("${AIDBOX_CLIENT_ID:root}")
    private String clientId;

/*     @Value("${AIDBOX_CLIENT_SECRET}")
    private String clientSecret; */

    // Yipeng 9.28 update for test h2 database
    @Value("${AIDBOX_CLIENT_SECRET:hZpB2JalNt}")
    private String clientSecret;

    private String accessToken = null;
    private Instant tokenExpiry = Instant.EPOCH;

    /** take token，contain cache and expire refresh */
    private String getAccessToken() {
        if (accessToken != null && Instant.now().isBefore(tokenExpiry.minusSeconds(60))) {
            return accessToken;
        }
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            String body = "grant_type=client_credentials"
                    + "&client_id=" + clientId
                    + "&client_secret=" + clientSecret;

            HttpEntity<String> req = new HttpEntity<>(body, headers);
            ResponseEntity<String> resp = restTemplate.postForEntity(tokenUrl, req, String.class);

            JsonNode json = objectMapper.readTree(resp.getBody());
            accessToken = json.get("access_token").asText();
            int expiresIn = json.has("expires_in") ? json.get("expires_in").asInt() : 300;
            tokenExpiry = Instant.now().plusSeconds(expiresIn);

            log.info("Obtained Aidbox access token (expires in {}s)", expiresIn);
            return accessToken;
        } catch (Exception e) {
            log.error("Failed to get Aidbox token", e);
            accessToken = null;
            tokenExpiry = Instant.EPOCH;
            return null;
        }
    }

    @Scheduled(fixedDelay = 5000)
    public void syncObservations() {
        try {
            String token = getAccessToken();
            if (token == null) {
                log.warn("Skip sync: no access token");
                return;
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(token);
            headers.setAccept(java.util.List.of(MediaType.APPLICATION_JSON));

            String url = aidboxBase + "/Observation?_sort=-_lastUpdated&_count=10";
            HttpEntity<Void> entity = new HttpEntity<>(headers);

            ResponseEntity<String> resp = restTemplate.exchange(url, HttpMethod.GET, entity, String.class);

            JsonNode bundle = objectMapper.readTree(resp.getBody());
            if (!bundle.has("entry")) {
                log.debug("No entries in Observation bundle");
                return;
            }

            for (JsonNode e : bundle.get("entry")) {
                JsonNode obs = e.get("resource");
                if (obs == null || !obs.has("id")) continue;

                String obsId = obs.get("id").asText();
                if (processedIds.contains(obsId)) continue;

                boolean exists = repo.existsByObservationId(obsId);
                if (!exists) {
                    ObservationEvent event = ObservationEvent.builder()
                            .resourceType("Observation")
                            .observationId(obsId)
                            .status(ObservationEvent.Status.PENDING)
                            .payload(obs.toString())
                            .receivedAt(Instant.now())
                            .build();
                    repo.save(event);
                    log.info("Synced new Observation: {}", obsId);
                }

                processedIds.add(obsId);
                if (processedIds.size() > 1000) processedIds.clear();
            }

        } catch (org.springframework.web.client.HttpClientErrorException.Unauthorized e) {
            // token not working → clean，automatic fetch as long as next sheduled work
            log.warn("401 from Aidbox, will refresh token");
            accessToken = null;
            tokenExpiry = Instant.EPOCH;
        } catch (Exception e) {
            log.error("Sync failed", e);
        }
    }
}

