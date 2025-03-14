package tech.zodiac.px_um.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tech.zodiac.px_um.model.EmailVerificationLog;
import tech.zodiac.px_um.model.EmailEventType;

import java.util.Optional;

public interface EmailVerificationLogRepository extends JpaRepository<EmailVerificationLog,Integer> {
    Optional<EmailVerificationLog> findAllByUserId(Integer userId);
}
