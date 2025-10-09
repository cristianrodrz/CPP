package tech.zodiac.epicwriter.web;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import tech.zodiac.epicwriter.domain.ObservationEvent;
import tech.zodiac.epicwriter.repo.ObservationEventRepository;
import tech.zodiac.epicwriter.service.EpicAuthService;
import tech.zodiac.epicwriter.service.ObservationEventProcessor;
import tech.zodiac.epicwriter.service.ObservationLogService;
import tech.zodiac.epicwriter.service.EpicObservationSender;

import java.time.Instant;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/epic-test")
@RequiredArgsConstructor
public class EpicTestController {
    
    private final EpicAuthService epicAuthService;
    private final ObservationLogService observationLogService;
    private final ObservationEventRepository repo;
    private final ObservationEventProcessor processor;
    private final EpicObservationSender epicSender;

    @Value("${epic.client-id:}")                
    private String epicClientId;

    
    @GetMapping("/auth")
    public ResponseEntity<?> testAuthentication() {
        try {
            String token = epicAuthService.getAccessToken();
            return ResponseEntity.ok(Map.of(
                "status", "success",
                "tokenReceived", token != null && !token.isEmpty(),
                "tokenLength", token != null ? token.length() : 0
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "status", "failed",
                "error", e.getMessage()
            ));
        }
    }

    @GetMapping("/find-encounters")
    public ResponseEntity<?> findEncountersForTestPatients() {
        String token = epicAuthService.getAccessToken();
        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setBearerAuth(token);
        headers.setAccept(java.util.List.of(org.springframework.http.MediaType.valueOf("application/fhir+json")));
        
        org.springframework.web.client.RestTemplate rest = new org.springframework.web.client.RestTemplate();
        
        // Try to get encounters for Camila Lopez
        String url = "https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4/Encounter?patient=erXuFYUfucBZaryVksYEcMg3";
        
        try {
            ResponseEntity<String> response = rest.exchange(
                url,
                org.springframework.http.HttpMethod.GET,
                new org.springframework.http.HttpEntity<>(headers),
                String.class
            );

            log.info("Epic encounter search response: {}", response.getBody());
            
            return ResponseEntity.ok(Map.of(
                "status", "success",
                "response", response.getBody()
            ));
        } catch (org.springframework.web.client.HttpStatusCodeException e) {
            String epicError = e.getResponseBodyAsString();
            log.error("Epic encounter search failed with status {}: {}", e.getStatusCode(), epicError);
            return ResponseEntity.status(400).body(Map.of(
                "error", e.getMessage(),
                //"epicResponse", e.getResponseBodyAsString()
                "epicResponse", epicError
            ));
        } catch (Exception e) {
            log.error("Unexpected error searching encounters", e);
            return ResponseEntity.status(400).body(Map.of(
                "error", e.getMessage()
            ));

        }
    }

    @GetMapping("/test-patients")
    public ResponseEntity<?> getTestPatients() {
        // Epic sandbox typically has these test patient IDs
        // These are common in Epic's public sandbox
        return ResponseEntity.ok(Map.of(
        "info", "Real Epic sandbox test patient IDs from documentation",
            "patients", java.util.List.of(
                Map.of("name", "Camila Lopez", "id", "erXuFYUfucBZaryVksYEcMg3"),
                Map.of("name", "Derrick Lin", "id", "eq081-VQEgP8drUUqCWzHfw3"),
                Map.of("name", "Desiree Powell", "id", "eAB3mDIBBcyUKviyzrxsnAw3")
            )
        ));
    }

    /* @PostMapping("/test-observation")
    public ResponseEntity<?> createTestObservation() {
        // Use a known Epic sandbox patient ID
        String testPatientId = "Tbt3KuCY0B5PSrJvCu2j-PlK.aiHsu2xUjUM8bWpetXoB";
        
        String observation = String.format("""
        {
            "resourceType": "Observation",
            "status": "final",
            "category": [{
                "coding": [{
                    "system": "http://terminology.hl7.org/CodeSystem/observation-category",
                    "code": "vital-signs"
                }]
            }],
            "code": {
                "coding": [{
                    "system": "http://loinc.org",
                    "code": "29463-7",
                    "display": "Body weight"
                }]
            },
            "subject": {
                "reference": "Patient/%s"
            },
            "effectiveDateTime": "%s",
            "valueQuantity": {
                "value": 75.5,
                "unit": "kg",
                "system": "http://unitsofmeasure.org",
                "code": "kg"
            }
        }
        """, testPatientId, Instant.now().toString());
        
        // Save to local DB for processing
        ObservationEvent event = ObservationEvent.builder()
            .resourceType("Observation")
            .observationId("test-" + System.currentTimeMillis())
            .status(ObservationEvent.Status.PENDING)
            .payload(observation)
            .receivedAt(Instant.now())
            .build();
        
        ObservationEvent saved = repo.save(event);
        processor.process(saved);  // Process immediately
        
        return ResponseEntity.ok(Map.of(
            "eventId", saved.getId(),
            "status", saved.getStatus(),
            "message", "Check database for results"
        ));
    } */

    /* @PostMapping("/test-camila")
    public ResponseEntity<?> testCamilaObservation() {
        String observation = """
        {
            "resourceType": "Observation",
            "status": "final",
            "category": [{
                "coding": [{
                    "system": "http://terminology.hl7.org/CodeSystem/observation-category",
                    "code": "vital-signs",
                    "display": "Vital Signs"
                }]
            }],
            "code": {
                "coding": [{
                    "system": "http://loinc.org",
                    "code": "29463-7",
                    "display": "Body Weight"
                }]
            },
            "subject": {
                "reference": "Patient/erXuFYUfucBZaryVksYEcMg3"
            },
            "effectiveDateTime": "2025-09-29T12:00:00-05:00",
            "valueQuantity": {
                "value": 72.0,
                "unit": "kg",
                "system": "http://unitsofmeasure.org",
                "code": "kg"
            }
        }
        """;
        
        try {
            String epicId = epicSender.sendObservationToEpic(observation);
            return ResponseEntity.ok(Map.of("success", true, "epicId", epicId));
        } catch (Exception e) {
            return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
        }
    } */

    @PostMapping("/push-observation")
    public ResponseEntity<?> pushObservation(
            @RequestParam String patientId,
            @RequestParam(required = false) String encounterId,
            @RequestParam(defaultValue = "29463-7") String loinc,
            @RequestParam(defaultValue = "70") double value,
            @RequestParam(defaultValue = "kg") String unit
    ) {
        var obs = new java.util.HashMap<String, Object>();
        obs.put("resourceType", "Observation");
        obs.put("status", "final");
        obs.put("category", java.util.List.of(Map.of(
            "coding", java.util.List.of(Map.of(
                "system", "http://terminology.hl7.org/CodeSystem/observation-category",
                "code", "vital-signs"
            ))
        )));
        obs.put("code", Map.of(
            "coding", java.util.List.of(Map.of(
                "system", "http://loinc.org",
                "code", loinc
            ))
        ));
        obs.put("subject", Map.of("reference", "Patient/" + patientId));
        obs.put("effectiveDateTime", java.time.OffsetDateTime.now().toString());
        obs.put("valueQuantity", Map.of(
            "value", value,
            "unit", unit,
            "system", "http://unitsofmeasure.org",
            "code", unit
        ));
        
        if (encounterId != null && !encounterId.isBlank()) {
            obs.put("encounter", Map.of("reference", "Encounter/" + encounterId));
        }

        String payloadJson;
        try {
            payloadJson = new com.fasterxml.jackson.databind.ObjectMapper()
                .writeValueAsString(obs);
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            log.error("Failed to serialize observation", e);
            return ResponseEntity.status(500).body(Map.of(
                "error", "Failed to serialize observation"
            ));
        }

        try {
            String epicId = epicSender.sendObservationToEpic(payloadJson);
            
            // Save successful submission to database
            ObservationEvent event = ObservationEvent.builder()
                .resourceType("Observation")
                .observationId(epicId != null ? epicId : "epic-" + System.currentTimeMillis())
                .status(ObservationEvent.Status.PROCESSED)
                .payload(payloadJson)
                .receivedAt(java.time.Instant.now())
                .build();
            repo.save(event);
            
            var responseMap = new java.util.HashMap<String, Object>();
            responseMap.put("success", true);
            responseMap.put("epicId", epicId != null ? epicId : "Created");
            responseMap.put("message", "Observation sent to Epic!");
            
            return ResponseEntity.ok(responseMap);
        } catch (Exception e) {
            // Save failed attempt to database
            ObservationEvent event = ObservationEvent.builder()
                .resourceType("Observation")
                .observationId("failed-" + System.currentTimeMillis())
                .status(ObservationEvent.Status.FAILED)
                .payload(payloadJson)
                .errorMessage(e.getMessage())
                .receivedAt(java.time.Instant.now())
                .build();
            repo.save(event);
            
            log.error("Error in push-observation", e);
            var errorMap = new java.util.HashMap<String, Object>();
            errorMap.put("error", e.getMessage() != null ? e.getMessage() : "Unknown error");
            return ResponseEntity.status(400).body(errorMap);
        }
    }

    @PostMapping("/direct-epic-test")
    public ResponseEntity<?> directEpicTest() {
        try {
            String currentTime = java.time.OffsetDateTime.now().toString();
            String obs = String.format("""
            {
                "resourceType": "Observation",
                "status": "final",
                "category": [{"coding": [{"system": "http://terminology.hl7.org/CodeSystem/observation-category", "code": "vital-signs"}]}],
                "code": {"coding": [{"system": "http://loinc.org", "code": "29463-7"}]},
                "subject": {"reference": "Patient/erXuFYUfucBZaryVksYEcMg3"},
                "encounter": {"reference": "Encounter/eoK8nLRcEypNjtns4dgnF3Q3"},
                "effectiveDateTime": "%s",
                "valueQuantity": {"value": 75, "unit": "kg", "system": "http://unitsofmeasure.org", "code": "kg"}
            }
            """, currentTime);
            
            String result = epicSender.sendObservationToEpic(obs);
            
            // Also save to database for consistency
            ObservationEvent event = ObservationEvent.builder()
                .resourceType("Observation")
                .observationId(result != null ? result : "epic-" + System.currentTimeMillis())
                .status(ObservationEvent.Status.PROCESSED)
                .payload(obs)
                .receivedAt(java.time.Instant.now())
                .build();
            repo.save(event);
            
            return ResponseEntity.ok("Success: " + result);
        } catch (Exception e) {
            return ResponseEntity.status(400).body("Error: " + e.getMessage());
        }
    }


}