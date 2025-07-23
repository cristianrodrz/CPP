package tech.zodiac.px_um.model;

import org.junit.jupiter.api.Test;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

public class PasswordResetLogUnitTest {

    @Test
    void testDefaultConstructor() {
        // When
        PasswordResetLog log = new PasswordResetLog();

        // Then
        assertNotNull(log);
        assertNull(log.getId());
        assertNull(log.getUser());
        assertNull(log.getTimestamp());
        assertNull(log.getEventType());
    }

    @Test
    void testParameterizedConstructor() {
        // Given
        Integer id = 1;
        User user = new User();
        user.setId(5);
        LocalDateTime timestamp = LocalDateTime.of(2025, 7, 23, 2, 27, 15);
        PasswordEventType eventType = PasswordEventType.values()[0];

        // When
        PasswordResetLog log = new PasswordResetLog(id, user, timestamp, eventType);

        // Then
        assertNotNull(log);
        assertEquals(id, log.getId());
        assertEquals(user, log.getUser());
        assertEquals(timestamp, log.getTimestamp());
        assertEquals(eventType, log.getEventType());
    }

    @Test
    void testIdGetterAndSetter() {
        // Given
        PasswordResetLog log = new PasswordResetLog();
        Integer id = 1;

        // When
        log.setId(id);

        // Then
        assertEquals(id, log.getId());
    }

    @Test
    void testUserGetterAndSetter() {
        // Given
        PasswordResetLog log = new PasswordResetLog();
        User user = new User();
        user.setId(2);

        // When
        log.setUser(user);

        // Then
        assertEquals(user, log.getUser());
    }

    @Test
    void testTimestampGetterAndSetter() {
        // Given
        PasswordResetLog log = new PasswordResetLog();
        LocalDateTime timestamp = LocalDateTime.of(2025, 7, 23, 2, 27, 15);

        // When
        log.setTimestamp(timestamp);

        // Then
        assertEquals(timestamp, log.getTimestamp());
    }

    @Test
    void testEventTypeGetterAndSetter() {
        // Given
        PasswordResetLog log = new PasswordResetLog();
        PasswordEventType eventType = PasswordEventType.values()[0];

        // When
        log.setEventType(eventType);

        // Then
        assertEquals(eventType, log.getEventType());
    }

    @Test
    void testAllSettersAndGetters() {
        // Given
        PasswordResetLog log = new PasswordResetLog();
        Integer id = 5;
        User user = new User();
        user.setId(3);
        LocalDateTime timestamp = LocalDateTime.of(2025, 7, 23, 2, 27, 15);
        PasswordEventType eventType = PasswordEventType.values().length > 1 ?
                PasswordEventType.values()[1] : PasswordEventType.values()[0];

        // When
        log.setId(id);
        log.setUser(user);
        log.setTimestamp(timestamp);
        log.setEventType(eventType);

        // Then
        assertEquals(id, log.getId());
        assertEquals(user, log.getUser());
        assertEquals(timestamp, log.getTimestamp());
        assertEquals(eventType, log.getEventType());
    }

    @Test
    void testEnumValues() {
        assertTrue(PasswordEventType.values().length > 0,
                "PasswordEventType should have at least one value");

        for (PasswordEventType type : PasswordEventType.values()) {
            PasswordResetLog log = new PasswordResetLog();
            log.setEventType(type);
            assertEquals(type, log.getEventType());
        }
    }

    @Test
    void testLombokAnnotations() {

        try {
            PasswordResetLog.class.getDeclaredConstructor(
                    Integer.class, User.class, LocalDateTime.class, PasswordEventType.class);
        } catch (NoSuchMethodException e) {
            fail("AllArgsConstructor not found. Lombok annotation may not be working properly.");
        }

        try {
            PasswordResetLog.class.getDeclaredConstructor();
        } catch (NoSuchMethodException e) {
            fail("NoArgsConstructor not found. Lombok annotation may not be working properly.");
        }

        PasswordResetLog log = new PasswordResetLog();
        Integer id = 10;
        log.setId(id);
        assertEquals(id, log.getId(), "Getter/Setter not working properly. Lombok annotation may not be working correctly.");
    }
}