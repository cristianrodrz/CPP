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
                    // Clean the observation before saving
                    String cleanedPayload = cleanObservationForEpic(obs);
                    
                    ObservationEvent event = ObservationEvent.builder()
                            .resourceType("Observation")
                            .observationId(obsId)
                            .status(ObservationEvent.Status.PENDING)
                            .payload(cleanedPayload)
                            .receivedAt(Instant.now())
                            .build();
                    repo.save(event);
                    log.info("Synced new Observation: {}", obsId);
                }

                processedIds.add(obsId);
                if (processedIds.size() > 1000) processedIds.clear();
            }

        } catch (Exception e) {
            log.error("Sync failed", e);
        }
    }

    private String cleanObservationForEpic(JsonNode obs) throws Exception {
        com.fasterxml.jackson.databind.node.ObjectNode cleaned = 
            objectMapper.createObjectNode();
        
        // Copy essential fields
        cleaned.put("resourceType", "Observation");
        cleaned.put("status", obs.has("status") ? obs.get("status").asText() : "final");
        
        // Add required category field for Epic
        com.fasterxml.jackson.databind.node.ArrayNode categoryArray = 
            objectMapper.createArrayNode();
        com.fasterxml.jackson.databind.node.ObjectNode categoryItem = 
            objectMapper.createObjectNode();
        com.fasterxml.jackson.databind.node.ArrayNode codingArray = 
            objectMapper.createArrayNode();
        com.fasterxml.jackson.databind.node.ObjectNode coding = 
            objectMapper.createObjectNode();
        coding.put("system", "http://terminology.hl7.org/CodeSystem/observation-category");
        coding.put("code", "vital-signs");
        codingArray.add(coding);
        categoryItem.set("coding", codingArray);
        categoryArray.add(categoryItem);
        cleaned.set("category", categoryArray);
        
        // Copy code
        if (obs.has("code")) {
            cleaned.set("code", obs.get("code"));
        }
        
        // Add patient reference - using the test patient ID
        // In production, this should come from the observation or be mapped appropriately
        com.fasterxml.jackson.databind.node.ObjectNode subject = 
            objectMapper.createObjectNode();
        subject.put("reference", "Patient/erXuFYUfucBZaryVksYEcMg3");
        cleaned.set("subject", subject);
        
        // Add encounter reference if available
        com.fasterxml.jackson.databind.node.ObjectNode encounter = 
            objectMapper.createObjectNode();
        encounter.put("reference", "Encounter/eoK8nLRcEypNjtns4dgnF3Q3");
        cleaned.set("encounter", encounter);
        
        // Handle value/valueQuantity
        if (obs.has("valueQuantity")) {
            cleaned.set("valueQuantity", obs.get("valueQuantity"));
        } else if (obs.has("value") && obs.get("value").has("Quantity")) {
            cleaned.set("valueQuantity", obs.get("value").get("Quantity"));
        }
        
        // Handle effectiveDateTime
        if (obs.has("effectiveDateTime")) {
            cleaned.put("effectiveDateTime", obs.get("effectiveDateTime").asText());
        } else if (obs.has("effective") && obs.get("effective").has("dateTime")) {
            cleaned.put("effectiveDateTime", obs.get("effective").get("dateTime").asText());
        } else {
            // Use current time if not specified
            cleaned.put("effectiveDateTime", java.time.OffsetDateTime.now().toString());
        }
        
        return objectMapper.writeValueAsString(cleaned);
    }
}

