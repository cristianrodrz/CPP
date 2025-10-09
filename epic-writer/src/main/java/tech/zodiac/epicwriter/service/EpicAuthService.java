package tech.zodiac.epicwriter.service;

import org.springframework.scheduling.annotation.Scheduled;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;


import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.Map;
import java.util.UUID;
import java.time.Duration;

@Service
@Slf4j
@RequiredArgsConstructor
public class EpicAuthService {
    
    @Value("${epic.client-id:your-epic-client-id}")
    private String clientId;
    
    @Value("${epic.token-endpoint:https://fhir.epic.com/interconnect-fhir-oauth/oauth2/token}")
    private String tokenEndpoint;
    
    @Value("${epic.fhir-base-url:https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4}")
    private String fhirBaseUrl;
    
    @Value("${epic.private-key}")
    private String privateKeyContent;
    
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();   
    private final RequestWithRetry retryService;
    private final EpicWriteLogService epicWriteLogService;

    private String cachedAccessToken;
    private Instant tokenExpiry;
    
    public String getAccessToken() {
        if (cachedAccessToken != null && Instant.now().isBefore(tokenExpiry.minusSeconds(60))) {
            return cachedAccessToken;
        }
        
        try {
            log.info("Requesting new Epic access token...");
            epicWriteLogService.logAuthAttempt("Token request initiated");
            
            String jwt = createJWT();
            String accessToken = exchangeJWTForToken(jwt);
            
            cachedAccessToken = accessToken;
            tokenExpiry = Instant.now().plusSeconds(3500);
            log.info("Successfully obtained Epic access token, expires at {}", tokenExpiry);
            
            epicWriteLogService.logAuthSuccess("Token obtained, expires at " + tokenExpiry);
            
            return accessToken;
        } catch (Exception e) {
            log.error("Failed to obtain Epic access token", e);
            epicWriteLogService.logAuthFailure("Authentication failed: " + e.getMessage());
            
            cachedAccessToken = null;
            tokenExpiry = Instant.EPOCH;
            throw new RuntimeException("Epic authentication failed", e);
        }
    }

    public String getClientId() { return clientId; }

    public void refreshToken() {
        log.info("Forcing token refresh...");
        epicWriteLogService.logTokenRefreshAttempt("Manual token refresh triggered");
        
        try {
            cachedAccessToken = null;
            tokenExpiry = Instant.EPOCH;
            getAccessToken();  // This will fetch a new token
            
            epicWriteLogService.logTokenRefreshSuccess("Token successfully refreshed");
        } catch (Exception e) {
            epicWriteLogService.logTokenRefreshFailure("Token refresh failed: " + e.getMessage());
            throw e;
        }
    }

    public boolean isTokenExpired() {
        return cachedAccessToken == null || Instant.now().isAfter(tokenExpiry);
    }
    
    private String createJWT() throws Exception {
        Instant now = Instant.now();
        Instant exp = now.plusSeconds(300); // 5 minutes expiry
        
        Map<String, Object> claims = Map.of(
            "iss", clientId,
            "sub", clientId,
            "aud", tokenEndpoint,
            "jti", UUID.randomUUID().toString(),
            "exp", exp.getEpochSecond(),
            "nbf", now.getEpochSecond(),
            "iat", now.getEpochSecond()
        );
        
        PrivateKey privateKey = loadPrivateKey();
        
        return Jwts.builder()
            .setClaims(claims)
            .signWith(SignatureAlgorithm.RS384, privateKey)
            .compact();
    }
    
    private PrivateKey loadPrivateKey() throws Exception {
        String privateKeyPEM = privateKeyContent
            .replace("-----BEGIN PRIVATE KEY-----", "")
            .replace("-----END PRIVATE KEY-----", "")
            .replaceAll("\\s+", "");
        
        byte[] keyBytes = Base64.getDecoder().decode(privateKeyPEM);
        PKCS8EncodedKeySpec keySpec = new PKCS8EncodedKeySpec(keyBytes);
        KeyFactory keyFactory = KeyFactory.getInstance("RSA");
        
        return keyFactory.generatePrivate(keySpec);
    }
    
    private String exchangeJWTForToken(String jwt) throws Exception {
        return retryService.execute(
            "Epic token exchange",
            3,  // 3 retries
            Duration.ofSeconds(2),  // 2 second wait between retries
            // onRetry callback
            (attempt, maxRetries) -> {
                if (attempt > 1) {
                    epicWriteLogService.logAuthRetry("Token exchange retry " + attempt + "/" + maxRetries);
                }
            },
            // actual request
            () -> {
                try {
                    HttpHeaders headers = new HttpHeaders();
                    headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
                    
                    MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
                    params.add("grant_type", "client_credentials");
                    params.add("client_assertion_type", "urn:ietf:params:oauth:client-assertion-type:jwt-bearer");
                    params.add("client_assertion", jwt);
                    
                    HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(params, headers);
                    
                    ResponseEntity<String> response = restTemplate.postForEntity(
                        tokenEndpoint,
                        request,
                        String.class
                    );
                    
                    Map<String, Object> responseBody = objectMapper.readValue(
                        response.getBody(), 
                        Map.class
                    );
                    
                    return (String) responseBody.get("access_token");
                } catch (Exception e) {
                    throw new RuntimeException("Token exchange failed", e);
                }
            }
        );
    }

    // Yipeng 10.4 update for scheduled token refresh
    /**
     * Scheduled task to refresh token before it expires
     * Runs every 50 minutes (3000 seconds) to ensure token is always fresh
     * Token expires after ~58 minutes (3500 seconds)
     */
    //@Scheduled(fixedDelay = 3000000) // 50 minutes in milliseconds
    @Scheduled(fixedDelay = 30000) // 30 seconds for testing
    public void scheduledTokenRefresh() {
        if (cachedAccessToken == null) {
            log.debug("No cached token to refresh");
            return;
        }
        
        Instant now = Instant.now();
        long secondsUntilExpiry = Duration.between(now, tokenExpiry).getSeconds();
        
        // Refresh if less than 10 minutes until expiry
        if (secondsUntilExpiry < 600) {
            log.info("Token expiring in {} seconds, triggering refresh", secondsUntilExpiry);
            epicWriteLogService.logTokenRefreshAttempt("Scheduled refresh: " + secondsUntilExpiry + "s until expiry");
            
            try {
                refreshToken();
            } catch (Exception e) {
                log.error("Scheduled token refresh failed", e);
            }
        } else {
            log.info("Token still valid for {} seconds", secondsUntilExpiry);
        }
    }
}