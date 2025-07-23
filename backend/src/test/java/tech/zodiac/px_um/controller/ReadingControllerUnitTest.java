package tech.zodiac.px_um.controller;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import tech.zodiac.px_um.dto.ReadingDto;
import tech.zodiac.px_um.model.Reading;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.service.ReadingLoggingService;
import tech.zodiac.px_um.service.ReadingService;
import tech.zodiac.px_um.service.UserService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ReadingControllerUnitTest {

    @Mock
    private ReadingService readingService;

    @Mock
    private UserService userService;

    @Mock
    private ReadingLoggingService readingLoggingService;

    @Mock
    private Authentication authentication;

    @InjectMocks
    private ReadingController readingController;

    private final Integer USER_ID = 1;

    @Test
    void testGetReadingById() {
        // Given
        Integer readingId = 1;
        User testUser = createTestUser();
        Reading testReading = createTestReading(testUser);

        when(readingService.getReadingById(readingId)).thenReturn(testReading);

        // When
        ResponseEntity<Reading> response = readingController.getReadingById(readingId);

        // Then
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(testReading, response.getBody());
        verify(readingService, times(1)).getReadingById(readingId);
    }

    @Test
    void testGetReadings() {
        // Given
        User testUser = createTestUser();
        Reading testReading = createTestReading(testUser);
        List<Reading> readings = List.of(testReading);

        when(authentication.getName()).thenReturn(USER_ID.toString());
        when(userService.getUserById(USER_ID)).thenReturn(testUser);
        when(readingService.findByUser(eq(testUser), any())).thenReturn(readings);

        // When
        ResponseEntity<List<Reading>> response = readingController.getReadings(authentication, Optional.empty());

        // Then
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(readings, response.getBody());
        verify(userService, times(1)).getUserById(USER_ID);
        verify(readingService, times(1)).findByUser(eq(testUser), any(Optional.class));
    }

    @Test
    void testCreateReading() {
        // Given
        User testUser = createTestUser();
        Map<String, Object> details = createTestDetails();
        ReadingDto readingDto = new ReadingDto(details);
        Reading testReading = createTestReading(testUser);

        when(authentication.getName()).thenReturn(USER_ID.toString());
        when(userService.getUserById(USER_ID)).thenReturn(testUser);
        when(readingService.create(testUser, readingDto)).thenReturn(testReading);
        doNothing().when(readingLoggingService).logReadingCreation(testUser, testReading);

        // When
        ResponseEntity<Reading> response = readingController.createReading(authentication, readingDto);

        // Then
        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals(testReading, response.getBody());
        verify(userService, times(1)).getUserById(USER_ID);
        verify(readingService, times(1)).create(testUser, readingDto);
        verify(readingLoggingService, times(1)).logReadingCreation(testUser, testReading);
    }

    private User createTestUser() {
        User user = new User();
        user.setId(USER_ID);
        return user;
    }

    private Map<String, Object> createTestDetails() {
        Map<String, Object> details = new HashMap<>();
        details.put("glucose", 120);
        details.put("timestamp", "2025-07-23T01:14:16Z");
        return details;
    }

    private Reading createTestReading(User user) {
        Reading reading = new Reading();
        reading.setId(1);
        reading.setUser(user);
        reading.setMetadata(createTestDetails());
        return reading;
    }
}