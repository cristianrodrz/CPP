package tech.zodiac.px_um.model;

import org.junit.jupiter.api.Test;
import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

public class ReadingUnitTest {

    @Test
    void testDefaultConstructor() {
        // When
        Reading reading = new Reading();

        // Then
        assertNotNull(reading);
        assertNull(reading.getId());
        assertNull(reading.getUser());
        assertNull(reading.getDetails());
    }

    @Test
    void testParameterizedConstructor() {
        // Given
        User user = new User();
        user.setId(1);

        Map<String, Object> details = new HashMap<>();
        details.put("glucose", 120);
        details.put("timestamp", "2025-07-23T01:37:05Z");

        // When
        Reading reading = new Reading(user, details);

        // Then
        assertNotNull(reading);
        assertEquals(user, reading.getUser());
        assertEquals(details, reading.getDetails());
        assertNull(reading.getId());
    }

    @Test
    void testIdGetterAndSetter() {
        // Given
        Reading reading = new Reading();
        Integer id = 1;

        // When
        reading.setId(id);

        // Then
        assertEquals(id, reading.getId());
    }

    @Test
    void testUserGetterAndSetter() {
        // Given
        Reading reading = new Reading();
        User user = new User();
        user.setId(2);

        // When
        reading.setUser(user);

        // Then
        assertEquals(user, reading.getUser());
    }

    @Test
    void testDetailsGetterAndSetter() {
        // Given
        Reading reading = new Reading();
        Map<String, Object> details = new HashMap<>();
        details.put("bloodPressure", "120/80");
        details.put("timestamp", "2025-07-23T01:37:05Z");

        // When
        reading.setMetadata(details);

        // Then
        assertEquals(details, reading.getDetails());
    }

    @Test
    void testAllSettersAndGetters() {
        // Given
        Reading reading = new Reading();
        Integer id = 5;
        User user = new User();
        user.setId(3);

        Map<String, Object> details = new HashMap<>();
        details.put("temperature", 98.6);
        details.put("timestamp", "2025-07-23T01:37:05Z");

        // When
        reading.setId(id);
        reading.setUser(user);
        reading.setMetadata(details);

        // Then
        assertEquals(id, reading.getId());
        assertEquals(user, reading.getUser());
        assertEquals(details, reading.getDetails());
    }

    @Test
    void testDetailsFunctionality() {
        // Given
        Map<String, Object> details = new HashMap<>();
        details.put("glucose", 120);

        Reading reading = new Reading();
        reading.setMetadata(details);

        // When - Adding another entry to details
        reading.getDetails().put("bloodPressure", "120/80");

        // Then - Verify both entries are in the details map
        assertEquals(120, reading.getDetails().get("glucose"));
        assertEquals("120/80", reading.getDetails().get("bloodPressure"));
    }

    @Test
    void testComplexDetailsValues() {
        // Given
        Map<String, Object> details = new HashMap<>();
        Map<String, Object> nestedMap = new HashMap<>();
        nestedMap.put("systolic", 120);
        nestedMap.put("diastolic", 80);

        details.put("bloodPressure", nestedMap);
        details.put("timestamp", "2025-07-23T01:37:05Z");

        // When
        Reading reading = new Reading();
        reading.setMetadata(details);

        // Then
        @SuppressWarnings("unchecked")
        Map<String, Object> retrievedNestedMap = (Map<String, Object>) reading.getDetails().get("bloodPressure");
        assertEquals(120, retrievedNestedMap.get("systolic"));
        assertEquals(80, retrievedNestedMap.get("diastolic"));
    }
}