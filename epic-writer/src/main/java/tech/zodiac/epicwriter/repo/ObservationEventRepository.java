package tech.zodiac.epicwriter.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import tech.zodiac.epicwriter.domain.ObservationEvent;
import java.util.List;
import tech.zodiac.epicwriter.domain.ObservationEvent.Status;

public interface ObservationEventRepository extends JpaRepository<ObservationEvent, Long> {
    boolean existsByObservationId(String observationId);
    List<ObservationEvent> findTop50ByStatusOrderByReceivedAtAsc(Status status);
    long countByObservationId(String observationId);
}

