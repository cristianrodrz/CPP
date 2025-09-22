package tech.zodiac.epicwriter.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tech.zodiac.epicwriter.domain.ObservationEvent;
import tech.zodiac.epicwriter.domain.ObservationEvent.Status;
import tech.zodiac.epicwriter.repo.ObservationEventRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ObservationEventProcessor {

    private final ObservationEventRepository repo;

    /**
     * every 3s process a batch of PENDING event.。
     * Running a single instance is sufficient; if we need to process multiple instances concurrently 
     * in the future, we can perform "preemption/locking" expansion.
     */
    @Transactional
    @Scheduled(fixedDelay = 3000)
    public void processPending() {
        List<ObservationEvent> batch = repo.findTop50ByStatusOrderByReceivedAtAsc(Status.PENDING);
        if (batch.isEmpty()) return;

        log.info("Processing {} pending observation events", batch.size());

        for (ObservationEvent e : batch) {
            try {
                // TODO: Implement our actual business processing here:
                //  For example: map/validate Observation → send to Epic → record audit, etc.
                //  Here, use placeholder logic to simulate "success processing":
                log.debug("Processing obsId={}", e.getObservationId());

                // processed success → mark as PROCESSED
                e.setStatus(Status.PROCESSED);

                // If we need to write processing time/remarks, we can add another field in the entity

            } catch (Exception ex) {
                log.error("Process failed, obsId={}", e.getObservationId(), ex);
                e.setStatus(Status.FAILED);
                // Record the failure reason field (if errorMessage is added to the entity) if needed
            }
        }
        // @Transactional will flush at the end of the method
    }
}

