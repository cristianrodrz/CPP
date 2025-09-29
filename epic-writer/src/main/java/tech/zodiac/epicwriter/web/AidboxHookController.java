package tech.zodiac.epicwriter.web;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import tech.zodiac.epicwriter.domain.ObservationEvent;
import tech.zodiac.epicwriter.repo.ObservationEventRepository;
import tech.zodiac.epicwriter.service.ObservationEventProcessor;
import java.time.Instant;
import java.util.*;

@RestController
@RequiredArgsConstructor
@Slf4j
public class AidboxHookController {

  private final ObservationEventRepository repo;
  private final ObservationEventProcessor processor;

  // Read from env:AIDBOX_WEBHOOK_TOKEN first; fallback to app.webhookToken; default "any-secret"
  @Value("${AIDBOX_WEBHOOK_TOKEN:${app.webhookToken:any-secret}}")
  private String token;

  // Accept both application/json and application/fhir+json
  @PostMapping(
      value = {"/aidbox-hook", "/webhook/observation"},
      consumes = {"application/json", "application/fhir+json"}
  )
  public ResponseEntity<?> handle(
      @RequestHeader(value = "X-Aidbox-Token", required = false) String sig,
      @RequestBody JsonNode body,
      HttpServletRequest request) {

    log.info("=== Webhook received ===");
    log.info("Content-Type: {}", request.getContentType());
    log.info("Token received: {}", sig);

    // 1) Token validation
    if (token != null && !token.isBlank() && !Objects.equals(token, sig)) {
      log.warn("Bad token");
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("bad token");
    }

    // 2) Handle both Bundle and single Observation
    String rt = body.path("resourceType").asText(null);
    int saved = 0;

    if ("Bundle".equals(rt) && body.has("entry") && body.get("entry").isArray()) {
      for (JsonNode entry : body.get("entry")) {
        JsonNode res = entry.path("resource");
        if (res != null && "Observation".equals(res.path("resourceType").asText())) {
          saved += persistObservation(res);
        }
      }
    } else if ("Observation".equals(rt)) {
      saved += persistObservation(body);
    } else {
      log.warn("Unsupported payload resourceType: {}", rt);
      return ResponseEntity.badRequest().body("payload must be Observation or Bundle");
    }

    return ResponseEntity.ok(Map.of("status", "OK", "saved", saved));
  }

  private int persistObservation(JsonNode obs) {
    String obsId = Optional.ofNullable(obs.path("id").asText(null))
                           .orElse(UUID.randomUUID().toString());

    boolean hasValue = obs.has("valueQuantity") || obs.has("component");
    if (!hasValue) {
      log.warn("Observation without valueQuantity/component, id={}", obsId);
    }

    var event = ObservationEvent.builder()
        .resourceType("Observation")
        .observationId(obsId)
        .status(ObservationEvent.Status.PENDING)
        .payload(obs.toString())
        .receivedAt(Instant.now())
        .build();
    repo.save(event);
    processor.process(event);

    // Extract representative code (support both valueQuantity and component Observations)
    String code = extractCode(obs);
    String effective = obs.path("effectiveDateTime").asText(null);
    log.info("Observation received: id={} code={} effective={}", obsId, code, effective);
    return 1;
  }

  /** Try to extract a representative code from code.coding[0].code or component[0].code.coding[0].code */
  private String extractCode(JsonNode obs) {
    JsonNode codeNode = obs.path("code").path("coding");
    if (codeNode.isArray() && codeNode.size() > 0) {
      String c = codeNode.get(0).path("code").asText(null);
      if (c != null && !c.isBlank()) return c;
    }
    JsonNode components = obs.path("component");
    if (components.isArray() && components.size() > 0) {
      JsonNode cc = components.get(0).path("code").path("coding");
      if (cc.isArray() && cc.size() > 0) {
        String c = cc.get(0).path("code").asText(null);
        if (c != null && !c.isBlank()) return c;
      }
    }
    return null;
  }

  @GetMapping("/events") public ResponseEntity<?> list(){ return ResponseEntity.ok(repo.findAll()); }
  @GetMapping("/health") public String health(){ return "ok"; }
}
