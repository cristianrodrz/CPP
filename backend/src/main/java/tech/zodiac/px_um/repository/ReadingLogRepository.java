package tech.zodiac.px_um.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tech.zodiac.px_um.model.ReadingLog;

@Repository
public interface ReadingLogRepository extends JpaRepository<ReadingLog, Long> {
}