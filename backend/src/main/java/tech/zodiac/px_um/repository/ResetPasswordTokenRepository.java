package tech.zodiac.px_um.repository;

import tech.zodiac.px_um.model.ResetPasswordToken;

import javax.swing.text.html.Option;
import java.util.Optional;

public interface ResetPasswordTokenRepository {
    Optional<ResetPasswordToken> findByResetPasswordToken(String token);
}
