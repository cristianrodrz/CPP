package tech.zodiac.px_um.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tech.zodiac.px_um.model.RefreshToken;

import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Integer> {
    Optional<RefreshToken> findByToken(String token);
}
