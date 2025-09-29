package tech.zodiac.epicwriter.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tech.zodiac.epicwriter.domain.ObservationEvent;
import tech.zodiac.epicwriter.repo.ObservationEventRepository;

import java.time.Instant;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ObservationLogService {

    private final ObservationEventRepository repo;
    private final ObjectMapper mapper = new ObjectMapper();

    public void save(ObservationEvent.Status status,
                     String resourceType,
                     String observationId,
                     Map<String, Object> payload) {
        try {
            String json = mapper.writeValueAsString(payload);
            ObservationEvent e = ObservationEvent.builder()
                    .status(status)
                    .resourceType(resourceType)
                    .observationId(observationId != null ? observationId : "")
                    .payload(json)
                    .receivedAt(Instant.now())
                    .build();
            repo.save(e);
        } catch (Exception ex) {
            // at least insert one row even JSON serialization failed
            ObservationEvent e = ObservationEvent.builder()
                    .status(ObservationEvent.Status.FAILED)
                    .resourceType(resourceType)
                    .observationId(observationId != null ? observationId : "")
                    .payload("{\"_logError\":\"" + ex.getMessage() + "\"}")
                    .receivedAt(Instant.now())
                    .build();
            repo.save(e);
        }
    }
}

