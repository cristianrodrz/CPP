package tech.zodiac.epicwriter.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import tech.zodiac.epicwriter.domain.ObservationEvent;

public interface ObservationEventRepository extends JpaRepository<ObservationEvent, Long> {}

