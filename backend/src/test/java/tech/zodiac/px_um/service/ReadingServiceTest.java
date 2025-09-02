package tech.zodiac.px_um.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.hl7.fhir.r4.model.Observation;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import tech.zodiac.px_um.dto.ReadingDto;
import tech.zodiac.px_um.exception.ReadingNotFoundException;
import tech.zodiac.px_um.fhir.FhirObservationService;
import tech.zodiac.px_um.fhir.ReadingToObservationMapper;
import tech.zodiac.px_um.model.Reading;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.repository.ReadingRepository;

@ExtendWith(MockitoExtension.class)
public class ReadingServiceTest {
    @Mock
    private ReadingRepository readingRepository;

    @Mock
    private ReadingToObservationMapper observationMapper;

    @Mock
    private FhirObservationService fhirObservationService;

    @InjectMocks
    private ReadingService readingService;

    private User testUser;
    private ReadingDto readingDto;
    private Reading savedReading;
    private Observation observation;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1);
        readingDto = new ReadingDto();
        readingDto.setDetails(Map.of("heartRate", 72));

        savedReading = new Reading(testUser, readingDto.getDetails());
        savedReading.setId(1);

        observation = new Observation();
    }

    @Test
    void create_ShouldSaveReadingAndSyncObservationSuccessfully() {
        when(readingRepository.save(any(Reading.class))).thenReturn(savedReading);
        when(observationMapper.readingToObservation(savedReading)).thenReturn(observation);
        when(fhirObservationService.createObservationOnFhirServer(observation))
                .thenReturn(new ResponseEntity<>("Success", HttpStatus.CREATED));

        Reading result = readingService.create(testUser, readingDto);

        assertEquals(savedReading, result, "Saved reading should be returned");
        verify(readingRepository).save(any(Reading.class));
        verify(observationMapper).readingToObservation(savedReading);
        verify(fhirObservationService).createObservationOnFhirServer(observation);
    }

    @Test
    void create_ShouldSaveReadingAndHandleFhirSyncFailureGracefully() {
        when(readingRepository.save(any(Reading.class))).thenReturn(savedReading);
        when(observationMapper.readingToObservation(savedReading)).thenReturn(observation);
        when(fhirObservationService.createObservationOnFhirServer(observation))
                .thenThrow(new RuntimeException("FHIR Server down"));

        Reading result = readingService.create(testUser, readingDto);

        assertEquals(savedReading, result, "Saved reading should be returned despite FHIR sync failure");
        verify(readingRepository).save(any(Reading.class));
        verify(observationMapper).readingToObservation(savedReading);
        verify(fhirObservationService).createObservationOnFhirServer(observation);

    }

    @Test
    void findAll_ShouldReturnAllReadings() {
        List<Reading> readings = List.of(savedReading);
        when(readingRepository.findAll()).thenReturn(readings);

        List<Reading> result = readingService.findAll();

        assertEquals(readings, result, "Should return all readings");
        verify(readingRepository).findAll();
    }

    @Test
    void findByUser_ShouldReturnPaginatedReadings() {
        List<Reading> readings = List.of(savedReading);
        when(readingRepository.findByUser(eq(testUser), any())).thenReturn(readings);

        List<Reading> result = readingService.findByUser(testUser, Optional.empty());

        assertEquals(readings, result, "Should return readings for user");
        verify(readingRepository).findByUser(eq(testUser), any());
    }

    @Test
    void getReadingById_ExistingId_ReturnsReading() {
        when(readingRepository.findById(1)).thenReturn(Optional.of(savedReading));

        Reading result = readingService.getReadingById(1);

        assertEquals(savedReading, result, "Should return reading by id");
        verify(readingRepository).findById(1);
    }

    @Test
    void getReadingById_NonExistingId_ThrowsReadingNotFoundException() {
        when(readingRepository.findById(999)).thenReturn(Optional.empty());

        assertThrows(ReadingNotFoundException.class, () -> readingService.getReadingById(999));
        verify(readingRepository).findById(999);
    }
}
