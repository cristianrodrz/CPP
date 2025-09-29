package tech.zodiac.epicwriter.web;

import lombok.RequiredArgsConstructor;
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

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/epic-test")
@RequiredArgsConstructor
public class EpicTestController {
    
    private final EpicAuthService epicAuthService;
    private final ObservationLogService observationLogService;
    private final ObservationEventRepository repo;
    private final ObservationEventProcessor processor;

    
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

    @GetMapping("/test-patients")
    public ResponseEntity<?> getTestPatients() {
        // Epic sandbox typically has these test patient IDs
        // These are common in Epic's public sandbox
        return ResponseEntity.ok(Map.of(
            "info", "Common Epic sandbox test patient IDs",
            "patients", java.util.List.of(
                "Tbt3KuCY0B5PSrJvCu2j-PlK.aiHsu2xUjUM8bWpetXoB",
                "eq081-VQEgP8drUUqCWzHfw3",
                "erDyLqjvTjIDikEHSvqPKSA3"
            ),
            "note", "Try these with the push-observation endpoint"
        ));
    }

    @PostMapping("/test-observation")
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
    }

    @PostMapping("/push-observation")
    public ResponseEntity<?> pushObservation(
            @RequestParam String patientId,
            @RequestParam(defaultValue = "29463-7") String loinc,
            @RequestParam(defaultValue = "70") double value,
            @RequestParam(defaultValue = "kg") String unit
    ) {
        // orgnaize Observation JSON
        Map<String, Object> obs = Map.of(
                "resourceType", "Observation",
                "status", "final",
                "category", java.util.List.of(Map.of("coding", java.util.List.of(Map.of(
                        "system", "http://terminology.hl7.org/CodeSystem/observation-category",
                        "code", "vital-signs"
                )))),
                "code", Map.of("coding", java.util.List.of(Map.of(
                        "system", "http://loinc.org",
                        "code", loinc
                ))),
                "subject", Map.of("reference", "Patient/" + patientId),
                "effectiveDateTime", java.time.OffsetDateTime.now().toString(),
                "valueQuantity", Map.of(
                        "value", value,
                        "unit", unit,
                        "system", "http://unitsofmeasure.org",
                        "code", unit
                )
        );

        String epicObsId = null;
        ObservationEvent.Status toLog = ObservationEvent.Status.PROCESSED; // default to PROCESSED
        try {
            String token = epicAuthService.getAccessToken();

            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setBearerAuth(token);
            headers.setAccept(java.util.List.of(org.springframework.http.MediaType.valueOf("application/fhir+json")));
            headers.setContentType(org.springframework.http.MediaType.valueOf("application/fhir+json"));

            org.springframework.web.client.RestTemplate rest = new org.springframework.web.client.RestTemplate();
            ResponseEntity<Map> resp = rest.postForEntity(
                    "https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4/Observation",
                    new org.springframework.http.HttpEntity<>(obs, headers),
                    Map.class
            );

            if (resp.getStatusCode().is2xxSuccessful()) {
                Object id = resp.getBody() != null ? resp.getBody().get("id") : null;
                epicObsId = id != null ? id.toString() : null;
                toLog = ObservationEvent.Status.PROCESSED;
            } else {
                // 4xx/5xx：first qeueu（PENDING）
                toLog = ObservationEvent.Status.PENDING;
            }
        } catch (org.springframework.web.client.RestClientResponseException ex) {
            // clearly 4xx/5xx
            toLog = ObservationEvent.Status.PENDING; // after get patientId, then compensation
        } catch (Exception ex) {
            toLog = ObservationEvent.Status.FAILED;
        } finally {
            observationLogService.save(toLog, "Observation", epicObsId, obs);
        }

        return ResponseEntity.ok(Map.of(
                "status", toLog.name(),
                "observationId", epicObsId
        ));
    }
}