package tech.zodiac.epicwriter.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import tech.zodiac.epicwriter.domain.EpicWriteLog;

public interface EpicWriteLogRepository extends JpaRepository<EpicWriteLog, Long> {
}