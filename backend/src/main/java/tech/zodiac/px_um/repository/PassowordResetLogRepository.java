package tech.zodiac.px_um.repository;

import jakarta.persistence.criteria.CriteriaBuilder;
import org.springframework.data.jpa.repository.JpaRepository;
import tech.zodiac.px_um.model.PasswordEventType;
import tech.zodiac.px_um.model.PasswordResetLog;
import tech.zodiac.px_um.model.RefreshToken;

import java.time.LocalDateTime;
import java.util.Optional;

public interface PassowordResetLogRepository extends JpaRepository<PasswordResetLog,Integer> {
    Optional<PasswordResetLog> findAllByUserId(Integer userId);
    Optional<PasswordResetLog> findAllByEventType(PasswordEventType eventType);
    Optional<PasswordResetLog> findByTimestampBetween(LocalDateTime from, LocalDateTime to);
    Optional<PasswordResetLog> findByUserIdAndEventType(Integer userId, PasswordEventType eventType);
}
