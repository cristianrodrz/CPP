package tech.zodiac.px_um.model;

import org.junit.jupiter.api.Test;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

public class UserUnitTest {

    @Test
    void testDefaultConstructor() {
        // When
        User user = new User();

        // Then
        assertNotNull(user);
        assertNull(user.getId());
        assertNull(user.getFirstName());
        assertNull(user.getLastName());
        assertNull(user.getEmail());
        assertNull(user.getPassword());
        assertNull(user.getDob());
        assertNull(user.getGender());
        assertNull(user.getRole());
        assertFalse(user.isActive());
        assertFalse(user.isVerified());
    }

    @Test
    void testParameterizedConstructor() {
        // Given
        String firstName = "John";
        String lastName = "Doe";
        String email = "john.doe@example.com";
        String password = "password123";
        LocalDate dob = LocalDate.of(1990, 5, 15);
        Gender gender = Gender.MALE;

        // When
        User user = new User(firstName, lastName, email, password, dob, gender);

        // Then
        assertNotNull(user);
        assertEquals(firstName, user.getFirstName());
        assertEquals(lastName, user.getLastName());
        assertEquals(email, user.getEmail());
        assertEquals(password, user.getPassword());
        assertEquals(dob, user.getDob());
        assertEquals(gender, user.getGender());
        assertEquals(Role.USER, user.getRole());
        assertTrue(user.isActive());
        assertFalse(user.isVerified());
        assertNull(user.getId());
    }

    @Test
    void testIdGetterAndSetter() {
        // Given
        User user = new User();
        Integer id = 1;

        // When
        user.setId(id);

        // Then
        assertEquals(id, user.getId());
    }

    @Test
    void testFirstNameGetterAndSetter() {
        // Given
        User user = new User();
        String firstName = "Jane";

        // When
        user.setFirstName(firstName);

        // Then
        assertEquals(firstName, user.getFirstName());
    }

    @Test
    void testLastNameGetterAndSetter() {
        // Given
        User user = new User();
        String lastName = "Smith";

        // When
        user.setLastName(lastName);

        // Then
        assertEquals(lastName, user.getLastName());
    }

    @Test
    void testEmailGetterAndSetter() {
        // Given
        User user = new User();
        String email = "jane.smith@example.com";

        // When
        user.setEmail(email);

        // Then
        assertEquals(email, user.getEmail());
    }

    @Test
    void testActiveGetterAndSetter() {
        // Given
        User user = new User();
        boolean isActive = true;

        // When
        user.setActive(isActive);

        // Then
        assertEquals(isActive, user.isActive());
    }

    @Test
    void testRoleGetterAndSetter() {
        // Given
        User user = new User();
        Role role = Role.ADMIN;

        // When
        user.setRole(role);

        // Then
        assertEquals(role, user.getRole());
    }

    @Test
    void testPasswordGetterAndSetter() {
        // Given
        User user = new User();
        String password = "securePassword123!";

        // When
        user.setPassword(password);

        // Then
        assertEquals(password, user.getPassword());
    }

    @Test
    void testVerifiedGetterAndSetter() {
        // Given
        User user = new User();
        boolean isVerified = true;

        // When
        user.setVerified(isVerified);

        // Then
        assertEquals(isVerified, user.isVerified());
    }

    @Test
    void testDobGetterAndSetter() {
        // Given
        User user = new User();
        LocalDate dob = LocalDate.of(1985, 3, 20);

        // When
        user.setDob(dob);

        // Then
        assertEquals(dob, user.getDob());
    }

    @Test
    void testGenderGetterAndSetter() {
        // Given
        User user = new User();
        Gender gender = Gender.FEMALE;

        // When
        user.setGender(gender);

        // Then
        assertEquals(gender, user.getGender());
    }

    @Test
    void testAllSettersAndGetters() {
        // Given
        User user = new User();
        Integer id = 5;
        String firstName = "Alice";
        String lastName = "Johnson";
        String email = "alice.johnson@example.com";
        String password = "alice123!";
        LocalDate dob = LocalDate.of(1988, 9, 12);
        Gender gender = Gender.FEMALE;
        Role role = Role.ADMIN;
        boolean isActive = true;
        boolean isVerified = true;

        // When
        user.setId(id);
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email);
        user.setPassword(password);
        user.setDob(dob);
        user.setGender(gender);
        user.setRole(role);
        user.setActive(isActive);
        user.setVerified(isVerified);

        // Then
        assertEquals(id, user.getId());
        assertEquals(firstName, user.getFirstName());
        assertEquals(lastName, user.getLastName());
        assertEquals(email, user.getEmail());
        assertEquals(password, user.getPassword());
        assertEquals(dob, user.getDob());
        assertEquals(gender, user.getGender());
        assertEquals(role, user.getRole());
        assertEquals(isActive, user.isActive());
        assertEquals(isVerified, user.isVerified());
    }

    @Test
    void testConstructorDefaultsForActiveAndRole() {
        // Given
        String firstName = "Bob";
        String lastName = "Brown";
        String email = "bob.brown@example.com";
        String password = "bob123";
        LocalDate dob = LocalDate.of(1995, 2, 28);
        Gender gender = Gender.MALE;

        // When
        User user = new User(firstName, lastName, email, password, dob, gender);

        // Then
        assertTrue(user.isActive(), "New user should be active by default");
        assertEquals(Role.USER, user.getRole(), "New user should have USER role by default");
        assertFalse(user.isVerified(), "New user should not be verified by default");
    }

    @Test
    void testPasswordJsonIgnoreAnnotation() throws Exception {
        // Checking if the password field has the @JsonIgnore annotation
        java.lang.reflect.Field field = User.class.getDeclaredField("password");
        com.fasterxml.jackson.annotation.JsonIgnore annotation =
                field.getAnnotation(com.fasterxml.jackson.annotation.JsonIgnore.class);

        assertNotNull(annotation, "Password field should have @JsonIgnore annotation");
    }
}