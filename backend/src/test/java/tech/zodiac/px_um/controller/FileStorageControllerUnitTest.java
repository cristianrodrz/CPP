package tech.zodiac.px_um.controller;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;
import tech.zodiac.px_um.service.FileStorageService;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class FileStorageControllerUnitTest {

    @Mock
    private FileStorageService fileStorageService;

    @InjectMocks
    private FileStorageController fileStorageController;

    @Test
    void testUploadFile() {
        // Given
        MockMultipartFile testFile = new MockMultipartFile(
                "file",
                "test.txt",
                MediaType.TEXT_PLAIN_VALUE,
                "Test content".getBytes()
        );

        String expectedPath = "/storage/test.txt";
        when(fileStorageService.store(any(MultipartFile.class))).thenReturn(expectedPath);

        // When
        ResponseEntity<String> response = fileStorageController.uploadFile(testFile);

        // Then
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(expectedPath, response.getBody());
        verify(fileStorageService, times(1)).store(any(MultipartFile.class));
    }

    @Test
    void testServeExistingFile() {
        // Given
        String filename = "test.txt";
        Resource mockResource = mock(Resource.class);

        when(fileStorageService.load(filename)).thenReturn(mockResource);

        // When
        ResponseEntity<Resource> response = fileStorageController.serve(filename);

        // Then
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(mockResource, response.getBody());
        verify(fileStorageService, times(1)).load(filename);
    }

    @Test
    void testServeNonExistentFile() {
        // Given
        String filename = "nonexistent.txt";
        when(fileStorageService.load(filename)).thenReturn(null);

        // When
        ResponseEntity<Resource> response = fileStorageController.serve(filename);

        // Then
        assertNotNull(response);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNull(response.getBody());
        verify(fileStorageService, times(1)).load(filename);
    }
}