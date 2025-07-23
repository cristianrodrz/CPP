package tech.zodiac.px_um.model;

import org.junit.jupiter.api.Test;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

public class RefreshTokenUnitTest {

    @Test
    void testDefaultConstructor() {
        // When
        RefreshToken refreshToken = new RefreshToken();

        // Then
        assertNotNull(refreshToken);
        assertNull(refreshToken.getId());
        assertNull(refreshToken.getUser());
        assertNull(refreshToken.getRefreshToken());
        assertNull(refreshToken.getExpiresTime());
    }

    @Test
    void testParameterizedConstructor() {
        // Given
        User user = new User();
        user.setId(1);
        String token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U";
        LocalDateTime expiresTime = LocalDateTime.of(2025, 7, 24, 1, 38, 57);

        // When
        RefreshToken refreshToken = new RefreshToken(user, token, expiresTime);

        // Then
        assertNotNull(refreshToken);
        assertEquals(user, refreshToken.getUser());
        assertEquals(token, refreshToken.getRefreshToken());
        assertEquals(expiresTime, refreshToken.getExpiresTime());
        assertNull(refreshToken.getId());
    }

    @Test
    void testIdGetterAndSetter() {
        // Given
        RefreshToken refreshToken = new RefreshToken();
        Integer id = 1;

        // When
        refreshToken.setId(id);

        // Then
        assertEquals(id, refreshToken.getId());
    }

    @Test
    void testUserGetterAndSetter() {
        // Given
        RefreshToken refreshToken = new RefreshToken();
        User user = new User();
        user.setId(2);

        // When
        refreshToken.setUser(user);

        // Then
        assertEquals(user, refreshToken.getUser());
    }

    @Test
    void testRefreshTokenGetterAndSetter() {
        // Given
        RefreshToken refreshToken = new RefreshToken();
        String token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U";

        // When
        refreshToken.setRefreshToken(token);

        // Then
        assertEquals(token, refreshToken.getRefreshToken());
    }

    @Test
    void testExpiresTimeGetterAndSetter() {
        // Given
        RefreshToken refreshToken = new RefreshToken();
        LocalDateTime expiresTime = LocalDateTime.of(2025, 7, 24, 1, 38, 57);

        // When
        refreshToken.setExpiresTime(expiresTime);

        // Then
        assertEquals(expiresTime, refreshToken.getExpiresTime());
    }

    @Test
    void testAllSettersAndGetters() {
        // Given
        RefreshToken refreshToken = new RefreshToken();
        Integer id = 5;
        User user = new User();
        user.setId(3);
        String token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5ODc2NTQzMjEwIn0.FDvuqWLu9aK_JEzhm_9ZU1g85Vz-KXrzj8KOtqzmNB0";
        LocalDateTime expiresTime = LocalDateTime.of(2025, 7, 25, 1, 38, 57);

        // When
        refreshToken.setId(id);
        refreshToken.setUser(user);
        refreshToken.setRefreshToken(token);
        refreshToken.setExpiresTime(expiresTime);

        // Then
        assertEquals(id, refreshToken.getId());
        assertEquals(user, refreshToken.getUser());
        assertEquals(token, refreshToken.getRefreshToken());
        assertEquals(expiresTime, refreshToken.getExpiresTime());
    }

    @Test
    void testExpirationTimeComparison() {
        // Given
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime future = now.plusHours(24);
        LocalDateTime past = now.minusHours(24);

        User user = new User();
        user.setId(1);
        String token = "valid-refresh-token";

        // When
        RefreshToken validToken = new RefreshToken(user, token, future);
        RefreshToken expiredToken = new RefreshToken(user, token, past);

        // Then
        assertTrue(validToken.getExpiresTime().isAfter(now), "Valid token should have an expiration time in the future");
        assertTrue(expiredToken.getExpiresTime().isBefore(now), "Expired token should have an expiration time in the past");
    }

    @Test
    void testTokenUniqueness() {
        // Given
        User user1 = new User();
        user1.setId(1);
        User user2 = new User();
        user2.setId(2);

        String token = "unique-token";
        LocalDateTime expiresTime = LocalDateTime.now().plusHours(24);

        // When
        RefreshToken refreshToken1 = new RefreshToken(user1, token, expiresTime);
        RefreshToken refreshToken2 = new RefreshToken(user2, token, expiresTime);

        // Then - Verify tokens have same value but different objects
        assertEquals(refreshToken1.getRefreshToken(), refreshToken2.getRefreshToken());
        assertNotSame(refreshToken1, refreshToken2);
    }
}