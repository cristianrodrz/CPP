package tech.zodiac.px_um.model;

import org.junit.jupiter.api.Test;
import java.time.LocalDateTime;
import jakarta.persistence.FetchType;
import jakarta.persistence.ManyToOne;

import static org.junit.jupiter.api.Assertions.*;

public class ReadingLogUnitTest {

    @Test
    void testDefaultConstructor() {
        // When
        ReadingLog log = new ReadingLog();

        // Then
        assertNotNull(log);
        assertNull(log.getId());
        assertNull(log.getReading());
        assertNull(log.getUser());
        assertNull(log.getAction());
        assertNull(log.getTimestamp());
    }

    @Test
    void testParameterizedConstructor() {
        // Given
        Reading reading = new Reading();
        User user = new User();
        ReadingLogAction action = ReadingLogAction.values()[0];
        LocalDateTime timestamp = LocalDateTime.of(2025, 7, 23, 2, 31, 6);

        // When
        ReadingLog log = new ReadingLog(reading, user, action, timestamp);

        // Then
        assertNotNull(log);
        assertEquals(reading, log.getReading());
        assertEquals(user, log.getUser());
        assertEquals(action, log.getAction());
        assertEquals(timestamp, log.getTimestamp());
        assertNull(log.getId());
    }

    @Test
    void testIdGetterAndSetter() {
        // Given
        ReadingLog log = new ReadingLog();
        Long id = 1L;

        // When
        log.setId(id);

        // Then
        assertEquals(id, log.getId());
    }

    @Test
    void testReadingGetterAndSetter() {
        // Given
        ReadingLog log = new ReadingLog();
        Reading reading = new Reading();

        // When
        log.setReading(reading);

        // Then
        assertEquals(reading, log.getReading());
    }

    @Test
    void testUserGetterAndSetter() {
        // Given
        ReadingLog log = new ReadingLog();
        User user = new User();

        // When
        log.setUser(user);

        // Then
        assertEquals(user, log.getUser());
    }

    @Test
    void testActionGetterAndSetter() {
        // Given
        ReadingLog log = new ReadingLog();
        ReadingLogAction action = ReadingLogAction.values()[0];

        // When
        log.setAction(action);

        // Then
        assertEquals(action, log.getAction());
    }

    @Test
    void testTimestampGetterAndSetter() {
        // Given
        ReadingLog log = new ReadingLog();
        LocalDateTime timestamp = LocalDateTime.of(2025, 7, 23, 2, 31, 6);

        // When
        log.setTimestamp(timestamp);

        // Then
        assertEquals(timestamp, log.getTimestamp());
    }

    @Test
    void testAllSettersAndGetters() {
        // Given
        ReadingLog log = new ReadingLog();
        Long id = 5L;
        Reading reading = new Reading();
        User user = new User();
        ReadingLogAction action = ReadingLogAction.values().length > 1 ?
                ReadingLogAction.values()[1] : ReadingLogAction.values()[0];
        LocalDateTime timestamp = LocalDateTime.of(2025, 7, 23, 2, 31, 6);

        // When
        log.setId(id);
        log.setReading(reading);
        log.setUser(user);
        log.setAction(action);
        log.setTimestamp(timestamp);

        // Then
        assertEquals(id, log.getId());
        assertEquals(reading, log.getReading());
        assertEquals(user, log.getUser());
        assertEquals(action, log.getAction());
        assertEquals(timestamp, log.getTimestamp());
    }

    @Test
    void testEnumValues() {
        assertTrue(ReadingLogAction.values().length > 0,
                "ReadingLogAction should have at least one value");

        for (ReadingLogAction action : ReadingLogAction.values()) {
            ReadingLog log = new ReadingLog();
            log.setAction(action);
            assertEquals(action, log.getAction());
        }
    }

    @Test
    void testJpaAnnotations() {

        try {
            Class<ReadingLog> clazz = ReadingLog.class;

            assertNotNull(clazz.getAnnotation(jakarta.persistence.Entity.class),
                    "ReadingLog should be annotated with @Entity");

            jakarta.persistence.Table tableAnnotation = clazz.getAnnotation(jakarta.persistence.Table.class);
            assertNotNull(tableAnnotation, "ReadingLog should be annotated with @Table");
            assertEquals("reading_log", tableAnnotation.name(), "Table name should be 'reading_log'");

            assertTrue(clazz.getDeclaredField("reading").isAnnotationPresent(ManyToOne.class),
                    "Reading field should have @ManyToOne annotation");
            assertTrue(clazz.getDeclaredField("user").isAnnotationPresent(ManyToOne.class),
                    "User field should have @ManyToOne annotation");

        } catch (Exception e) {
            fail("Error checking JPA annotations: " + e.getMessage());
        }
    }
}