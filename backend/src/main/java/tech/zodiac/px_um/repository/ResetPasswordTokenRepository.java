package tech.zodiac.px_um.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tech.zodiac.px_um.model.ResetPasswordToken;

import javax.swing.text.html.Option;
import java.util.Optional;

public interface ResetPasswordTokenRepository extends JpaRepository<ResetPasswordToken, Integer> {
    Optional<ResetPasswordToken> findByResetPasswordToken(String token);
}
