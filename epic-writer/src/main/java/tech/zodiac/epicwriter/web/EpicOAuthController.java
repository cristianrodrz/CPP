package tech.zodiac.epicwriter.web;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/oauth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Allow mobile app to access
public class EpicOAuthController {

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${smart.client-id}") 
    private String smartClientId;

    @Value("${smart.client-secret:}") 
    private String smartClientSecret;

    @Value("${smart.redirect-uri}") 
    private String smartRedirectUri;

    @Value("${epic.fhir-base-url:https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4}")
    private String fhirBaseUrl;

    /**
     * Step 1: Generate the authorization URL for the mobile app
     */
    @GetMapping("/auth-url")
    public ResponseEntity<?> getAuthorizationUrl() {
        try {
            // Get the SMART configuration
            String smartConfigUrl = fhirBaseUrl + "/.well-known/smart-configuration";
            ResponseEntity<String> configResponse = restTemplate.getForEntity(smartConfigUrl, String.class);
            JsonNode config = objectMapper.readTree(configResponse.getBody());
            
            String authEndpoint = config.get("authorization_endpoint").asText();
            
            // Generate a random state parameter for security
            String state = UUID.randomUUID().toString();
            
            // Build the authorization URL
            String authUrl = authEndpoint + "?" +
                "response_type=code" +
                "&client_id=" + URLEncoder.encode(smartClientId, StandardCharsets.UTF_8) +
                "&redirect_uri=" + URLEncoder.encode(smartRedirectUri, StandardCharsets.UTF_8) +
                "&scope=" + URLEncoder.encode("openid fhirUser launch/patient patient/*.read", StandardCharsets.UTF_8) +
                "&state=" + state +
                "&aud=" + URLEncoder.encode(fhirBaseUrl, StandardCharsets.UTF_8);
            
            log.info("Generated auth URL for state: {}", state);
            
            return ResponseEntity.ok(Map.of(
                "authUrl", authUrl,
                "state", state
            ));
            
        } catch (Exception e) {
            log.error("Failed to generate auth URL", e);
            return ResponseEntity.status(500).body(Map.of(
                "error", "Failed to generate authorization URL: " + e.getMessage()
            ));
        }
    }

    /**
     * Step 2: Handle the OAuth callback after user authenticates
     */
    @GetMapping("/callback")
    public ResponseEntity<?> handleCallback(
            @RequestParam String code,
            @RequestParam(required = false) String state) {
        
        log.info("Received OAuth callback with code: {} and state: {}", code, state);
        
        try {
            // Get the token endpoint from SMART configuration
            String smartConfigUrl = fhirBaseUrl + "/.well-known/smart-configuration";
            ResponseEntity<String> configResponse = restTemplate.getForEntity(smartConfigUrl, String.class);
            JsonNode config = objectMapper.readTree(configResponse.getBody());
            
            String tokenEndpoint = config.get("token_endpoint").asText();
            
            // Exchange authorization code for access token
            String body = "grant_type=authorization_code" +
                "&code=" + URLEncoder.encode(code, StandardCharsets.UTF_8) +
                "&redirect_uri=" + URLEncoder.encode(smartRedirectUri, StandardCharsets.UTF_8);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            // secret client：Authorization: Basic base64(client_id:client_secret)
            if (smartClientSecret != null && !smartClientSecret.isBlank()) {
                String basic = java.util.Base64.getEncoder().encodeToString(
                        (smartClientId + ":" + smartClientSecret).getBytes(StandardCharsets.UTF_8));
                headers.set(HttpHeaders.AUTHORIZATION, "Basic " + basic);
            } else {
                // public client：put client_id into body
                body += "&client_id=" + URLEncoder.encode(smartClientId, StandardCharsets.UTF_8);
            }

            HttpEntity<String> tokenRequest = new HttpEntity<>(body, headers);
            ResponseEntity<String> tokenResponse = restTemplate.exchange(
                    tokenEndpoint, HttpMethod.POST, tokenRequest, String.class);
            
            JsonNode tokenData = objectMapper.readTree(tokenResponse.getBody());
            String accessToken = tokenData.get("access_token").asText();
            String patientId = tokenData.get("patient").asText(); // Epic returns patient ID in token response
            
            log.info("Successfully obtained access token and patient ID: {}", patientId);
            
            // For now, just return the patient ID as requested
            // In the future, you might want to store this in your database
            return ResponseEntity.ok(Map.of(
                "success", true,
                "patientId", patientId,
                "message", "Successfully authenticated and retrieved patient ID"
            ));
            
        } catch (Exception e) {
            log.error("Failed to handle OAuth callback", e);
            return ResponseEntity.status(500).body(Map.of(
                "error", "Failed to process authentication: " + e.getMessage()
            ));
        }
    }

    /**
     * Optional: Get patient details using the access token
     */
    @PostMapping("/patient-details")
    public ResponseEntity<?> getPatientDetails(
            @RequestBody Map<String, String> request) {
        
        String accessToken = request.get("accessToken");
        String patientId = request.get("patientId");
        
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(accessToken);
            headers.setAccept(java.util.List.of(MediaType.valueOf("application/fhir+json")));
            
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            
            String patientUrl = fhirBaseUrl + "/Patient/" + patientId;
            ResponseEntity<String> response = restTemplate.exchange(
                patientUrl,
                HttpMethod.GET,
                entity,
                String.class
            );
            
            log.info("Retrieved patient details for ID: {}", patientId);
            
            return ResponseEntity.ok(Map.of(
                "patient", objectMapper.readTree(response.getBody())
            ));
            
        } catch (Exception e) {
            log.error("Failed to get patient details", e);
            return ResponseEntity.status(500).body(Map.of(
                "error", "Failed to retrieve patient details: " + e.getMessage()
            ));
        }
    }
}
