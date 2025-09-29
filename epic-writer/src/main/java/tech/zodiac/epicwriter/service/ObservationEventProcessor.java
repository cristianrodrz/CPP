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
    private final EpicObservationSender epicSender;

    // ===== NEW: single-event API so controllers can trigger immediately =====
    // ADD
    @Transactional
    public void process(ObservationEvent e) {
        handleOne(e);     // do the work
        repo.save(e);     // persist the new status/id
    }

    /**
     * every 3s process a batch of PENDING events.
     */
    @Transactional
    @Scheduled(fixedDelay = 3000)
    public void processPending() {
        List<ObservationEvent> batch = repo.findTop50ByStatusOrderByReceivedAtAsc(Status.PENDING);
        if (batch.isEmpty()) return;

        log.info("Processing {} pending observation events", batch.size());
        for (ObservationEvent e : batch) {
            handleOne(e);   // CHANGE: reuse the same logic
            repo.save(e);   // persist per item
        }
    }

    // ===== Extracted core logic, shared by both paths =====
    private void handleOne(ObservationEvent e) {
        try {
            log.debug("Processing obsId={} (event id={})", e.getObservationId(), e.getId());
            String epicId = epicSender.sendObservationToEpic(e.getPayload());
            e.setStatus(Status.PROCESSED);
            e.setObservationId(epicId);
            log.info("Event {} processed successfully, epicId={}", e.getId(), epicId);
            
        } catch (RuntimeException ex) {
            String msg = ex.getMessage() == null ? "" : ex.getMessage();
            e.setErrorMessage(msg);  // Store error for debugging
            
            if (msg.contains("Epic error 400")) {
                e.setStatus(Status.ERROR_4XX);
                log.warn("Epic 400 error for event {}: {}", e.getId(), msg);
            } else if (msg.contains("Epic error 401")) {
                // Token expired, should trigger refresh
                e.setStatus(Status.PENDING);  // Retry later
                log.warn("Auth error, marking for retry: {}", msg);
            } else {
                e.setStatus(Status.FAILED);
                log.error("Epic send failed for event {}: {}", e.getId(), msg);
            }
        } catch (Exception ex) {
            log.error("Unexpected error processing event {}", e.getId(), ex);
            e.setStatus(Status.FAILED);
            e.setErrorMessage(ex.getMessage());
        }
    }
}


