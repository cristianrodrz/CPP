package tech.zodiac.epicwriter.web;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/mock")
@Slf4j
public class MockDataController {
    
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private String accessToken = null;
    
    @PostMapping("/create-weight")
    public ResponseEntity<?> createWeight(@RequestParam(defaultValue = "75.5") double weight) {
        String observation = String.format("""
        {
          "resourceType": "Observation",
          "status": "final",
          "code": {
            "coding": [{
              "system": "http://loinc.org",
              "code": "29463-7",
              "display": "Body weight"
            }]
          },
          "valueQuantity": {
            "value": %.2f,
            "unit": "kg",
            "system": "http://unitsofmeasure.org"
          },
          "effectiveDateTime": "%s"
        }
        """, weight, Instant.now());
        
        log.info("Creating weight observation: {} kg", weight);
        return postToAidbox(observation);
    }
    
    @PostMapping("/create-oxygen")
    public ResponseEntity<?> createOxygen(@RequestParam(defaultValue = "98") int spo2) {
        String observation = String.format("""
        {
          "resourceType": "Observation",
          "status": "final",
          "code": {
            "coding": [{
              "system": "http://loinc.org",
              "code": "59408-5",
              "display": "Oxygen saturation"
            }]
          },
          "valueQuantity": {
            "value": %d,
            "unit": "%%",
            "system": "http://unitsofmeasure.org"
          },
          "effectiveDateTime": "%s"
        }
        """, spo2, Instant.now());
        
        log.info("Creating oxygen observation: {} %", spo2);
        return postToAidbox(observation);
    }
    
    private String getAccessToken() {
        if (accessToken != null) {
            return accessToken;
        }
        
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
            
            MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
            params.add("grant_type", "client_credentials");
            params.add("client_id", "root");
            params.add("client_secret", "hZpB2JalNt");
            
            HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(params, headers);
            
            ResponseEntity<String> response = restTemplate.postForEntity(
                "http://aidbox:8080/auth/token",
                request,
                String.class
            );
            
            JsonNode jsonResponse = objectMapper.readTree(response.getBody());
            accessToken = jsonResponse.get("access_token").asText();
            log.info("Got access token");
            return accessToken;
        } catch (Exception e) {
            log.error("Failed to get access token: ", e);
            return null;
        }
    }
    
    private ResponseEntity<?> postToAidbox(String observation) {
        try {
            log.info("Posting to Aidbox: {}", observation);
            
            String token = getAccessToken();
            if (token == null) {
                return ResponseEntity.status(500).body(Map.of(
                    "error", "Failed to authenticate with Aidbox"
                ));
            }
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(token);
            
            HttpEntity<String> request = new HttpEntity<>(observation, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(
                "http://aidbox:8080/Observation", 
                request, 
                String.class
            );
            
            log.info("Aidbox response: {}", response.getStatusCode());
            
            return ResponseEntity.ok(Map.of(
                "status", "created",
                "aidboxResponse", response.getBody()
            ));
        } catch (Exception e) {
            log.error("Error posting to Aidbox: ", e);
            // if it's 401，clear the token for retake it
            if (e.getMessage().contains("401")) {
                accessToken = null;
            }
            return ResponseEntity.status(500).body(Map.of(
                "error", e.getMessage(),
                "detail", e.toString()
            ));
        }
    }
}