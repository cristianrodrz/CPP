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

import java.time.Instant;
import java.util.Collections;
import java.util.Map;
import java.util.Objects;

@RestController
@RequiredArgsConstructor
@Slf4j

/**
 * AidboxHookController
 *
 * Purpose:
 * - Receive Aidbox webhook events (FHIR Observation) at POST /aidbox-hook
 * - Perform minimal auth (shared header token) and shape validation
 * - Persist a new ObservationEvent with status PENDING
 * - Log a concise summary to console (id/code/value/unit/timestamp)
 * - Expose /events (debug listing) and /health endpoints
 *
 * Notes:
 * - Token is read from environment variable AIDBOX_WEBHOOK_TOKEN (docker-compose `.env`)
 * - Aidbox should send header: X-Aidbox-Token: <same token>
 * - If body is not an Observation or lacks valueQuantity/component -> 400
 * - On success -> 200 { "status": "OK", "eventId": <id> }
 */

public class AidboxHookController {

  private final ObservationEventRepository repo;

  // Read the shared secret directly from env var AIDBOX_WEBHOOK_TOKEN (falls back to "changeme")
  @Value("${app.webhookToken:changeme}")
  private String token;

  @PostMapping("/aidbox-hook")
  public ResponseEntity<?> handle(
      @RequestHeader(value = "X-Aidbox-Token", required = false) String sig,
      @RequestBody JsonNode body, HttpServletRequest request) {
        // Yipeng 9.19 update
        log.info("=== Webhook received ===");
        log.info("Headers: {}", Collections.list(request.getHeaderNames()));
        log.info("Token received: {}", sig);
        log.info("Expected token: {}", token);
        log.info("Body: {}", body.toPrettyString());

    // 1) Auth: reject if missing/wrong token (401)
    if (token != null && !token.isBlank() && !Objects.equals(token, sig)) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("bad token");
    }

    // 2) Minimal shape validation
    String resourceType = body.path("resourceType").asText(null);
    if (!"Observation".equals(resourceType)) {
      return ResponseEntity.badRequest().body("resourceType must be Observation");
    }
    boolean hasValue = body.has("valueQuantity") || body.has("component");
    if (!hasValue) {
      return ResponseEntity.badRequest().body("no valueQuantity/component");
    }

    // 3) Persist as PENDING
    var e = ObservationEvent.builder()
        .resourceType("Observation")
        .observationId(body.path("id").asText(null))
        .status(ObservationEvent.Status.PENDING)
        .payload(body.toString())
        .receivedAt(Instant.now())
        .build();
    repo.save(e);

    // 4) Console log
    String code = body.path("code").path("coding").isArray() && body.path("code").path("coding").size()>0
        ? body.path("code").path("coding").get(0).path("code").asText(null) : null;
    String effective = body.path("effectiveDateTime").asText(null);
    log.info("Observation received: id={} code={} effective={}", e.getObservationId(), code, effective);

    return ResponseEntity.ok(Map.of("status", "OK", "eventId", e.getId()));
  }

  // Debug: list recent events
  @GetMapping("/events")
  public ResponseEntity<?> list() {
    return ResponseEntity.ok(repo.findAll());
  }

  // Health probe
  @GetMapping("/health") public String health(){ return "ok"; }
}

