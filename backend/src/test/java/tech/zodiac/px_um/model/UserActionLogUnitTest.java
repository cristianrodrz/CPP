package tech.zodiac.px_um.model;

import org.junit.jupiter.api.Test;
import java.time.LocalDateTime;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Column;
import jakarta.persistence.ManyToOne;

import static org.junit.jupiter.api.Assertions.*;

public class UserActionLogUnitTest {

    @Test
    void testDefaultConstructor() {
        // When
        UserActionLog log = new UserActionLog();

        // Then
        assertNotNull(log);
        assertNull(log.getId());
        assertNull(log.getUser());
        assertNull(log.getActionType());
        assertNull(log.getTimestamp());
        assertNull(log.getStatus());
        assertNull(log.getDetails());
        assertNull(log.getIpAddress());
    }

    @Test
    void testParameterizedConstructor() {
        // Given
        Integer id = 1;
        User user = new User();
        ActionType actionType = ActionType.values()[0];
        LocalDateTime timestamp = LocalDateTime.of(2025, 7, 23, 2, 34, 55);
        Status status = Status.values()[0];
        String details = "User logged in successfully";
        String ipAddress = "192.168.1.1";

        // When
        UserActionLog log = new UserActionLog(id, user, actionType, timestamp, status, details, ipAddress);

        // Then
        assertNotNull(log);
        assertEquals(id, log.getId());
        assertEquals(user, log.getUser());
        assertEquals(actionType, log.getActionType());
        assertEquals(timestamp, log.getTimestamp());
        assertEquals(status, log.getStatus());
        assertEquals(details, log.getDetails());
        assertEquals(ipAddress, log.getIpAddress());
    }

    @Test
    void testIdGetterAndSetter() {
        // Given
        UserActionLog log = new UserActionLog();
        Integer id = 1;

        // When
        log.setId(id);

        // Then
        assertEquals(id, log.getId());
    }

    @Test
    void testUserGetterAndSetter() {
        // Given
        UserActionLog log = new UserActionLog();
        User user = new User();
        user.setId(5);

        // When
        log.setUser(user);

        // Then
        assertEquals(user, log.getUser());
    }

    @Test
    void testActionTypeGetterAndSetter() {
        // Given
        UserActionLog log = new UserActionLog();
        ActionType actionType = ActionType.values()[0];

        // When
        log.setActionType(actionType);

        // Then
        assertEquals(actionType, log.getActionType());
    }

    @Test
    void testTimestampGetterAndSetter() {
        // Given
        UserActionLog log = new UserActionLog();
        LocalDateTime timestamp = LocalDateTime.of(2025, 7, 23, 2, 34, 55);

        // When
        log.setTimestamp(timestamp);

        // Then
        assertEquals(timestamp, log.getTimestamp());
    }

    @Test
    void testStatusGetterAndSetter() {
        // Given
        UserActionLog log = new UserActionLog();
        Status status = Status.values()[0];

        // When
        log.setStatus(status);

        // Then
        assertEquals(status, log.getStatus());
    }

    @Test
    void testDetailsGetterAndSetter() {
        // Given
        UserActionLog log = new UserActionLog();
        String details = "Password reset attempted";

        // When
        log.setDetails(details);

        // Then
        assertEquals(details, log.getDetails());
    }

    @Test
    void testIpAddressGetterAndSetter() {
        // Given
        UserActionLog log = new UserActionLog();
        String ipAddress = "10.0.0.1";

        // When
        log.setIpAddress(ipAddress);

        // Then
        assertEquals(ipAddress, log.getIpAddress());
    }

    @Test
    void testAllSettersAndGetters() {
        // Given
        UserActionLog log = new UserActionLog();
        Integer id = 5;
        User user = new User();
        user.setId(3);
        ActionType actionType = ActionType.values().length > 1 ?
                ActionType.values()[1] : ActionType.values()[0];
        LocalDateTime timestamp = LocalDateTime.of(2025, 7, 23, 2, 34, 55);
        Status status = Status.values().length > 1 ?
                Status.values()[1] : Status.values()[0];
        String details = "User profile updated";
        String ipAddress = "172.16.254.1";

        // When
        log.setId(id);
        log.setUser(user);
        log.setActionType(actionType);
        log.setTimestamp(timestamp);
        log.setStatus(status);
        log.setDetails(details);
        log.setIpAddress(ipAddress);

        // Then
        assertEquals(id, log.getId());
        assertEquals(user, log.getUser());
        assertEquals(actionType, log.getActionType());
        assertEquals(timestamp, log.getTimestamp());
        assertEquals(status, log.getStatus());
        assertEquals(details, log.getDetails());
        assertEquals(ipAddress, log.getIpAddress());
    }

    @Test
    void testEnumValues() {
        assertTrue(ActionType.values().length > 0,
                "ActionType should have at least one value");
        assertTrue(Status.values().length > 0,
                "Status should have at least one value");

        for (ActionType type : ActionType.values()) {
            UserActionLog log = new UserActionLog();
            log.setActionType(type);
            assertEquals(type, log.getActionType());
        }

        for (Status status : Status.values()) {
            UserActionLog log = new UserActionLog();
            log.setStatus(status);
            assertEquals(status, log.getStatus());
        }
    }

    @Test
    void testLombokAnnotations() {

        try {
            UserActionLog.class.getDeclaredConstructor(
                    Integer.class, User.class, ActionType.class, LocalDateTime.class,
                    Status.class, String.class, String.class);
        } catch (NoSuchMethodException e) {
            fail("AllArgsConstructor not found. Lombok annotation may not be working properly.");
        }

        try {
            UserActionLog.class.getDeclaredConstructor();
        } catch (NoSuchMethodException e) {
            fail("NoArgsConstructor not found. Lombok annotation may not be working properly.");
        }

        UserActionLog log = new UserActionLog();
        Integer id = 10;
        log.setId(id);
        assertEquals(id, log.getId(), "Getter/Setter not working properly. Lombok annotation may not be working correctly.");
    }

    @Test
    void testJpaAnnotations() {

        try {
            Class<UserActionLog> clazz = UserActionLog.class;

            assertNotNull(clazz.getAnnotation(Entity.class),
                    "UserActionLog should be annotated with @Entity");

            Table tableAnnotation = clazz.getAnnotation(Table.class);
            assertNotNull(tableAnnotation, "UserActionLog should be annotated with @Table");
            assertEquals("user_audit_log", tableAnnotation.name(), "Table name should be 'user_audit_log'");

            java.lang.reflect.Field userField = clazz.getDeclaredField("user");
            assertTrue(userField.isAnnotationPresent(ManyToOne.class),
                    "User field should have @ManyToOne annotation");

            java.lang.reflect.Field detailsField = clazz.getDeclaredField("details");
            Column columnAnnotation = detailsField.getAnnotation(Column.class);
            assertNotNull(columnAnnotation, "Details field should have @Column annotation");
            assertEquals("TEXT", columnAnnotation.columnDefinition(),
                    "Details column definition should be 'TEXT'");

        } catch (Exception e) {
            fail("Error checking JPA annotations: " + e.getMessage());
        }
    }
}