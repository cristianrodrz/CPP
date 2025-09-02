package tech.zodiac.px_um.controller;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import tech.zodiac.px_um.dto.DeviceRegistrationDto;
import tech.zodiac.px_um.dto.UpdateDeviceDto;
import tech.zodiac.px_um.model.Device;
import tech.zodiac.px_um.service.DeviceService;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class DeviceControllerUnitTest {

    @InjectMocks
    private DeviceController deviceController;

    @Mock
    private DeviceService deviceService;

    private Device testDevice;
    private DeviceRegistrationDto deviceRegistrationDto;
    private UpdateDeviceDto updateDeviceDto;

    @BeforeEach
    void setUp() {
        testDevice = new Device();
        testDevice.setId(1);
        testDevice.setName("Test Device");
        testDevice.setType("Test Type");
        testDevice.setBrand("Test Brand");
        testDevice.setImageUrl("http://example.com/image.jpg");

        deviceRegistrationDto = new DeviceRegistrationDto();
        deviceRegistrationDto.setName("Test Device");
        deviceRegistrationDto.setType("Test Type");
        deviceRegistrationDto.setBrand("Test Brand");
        deviceRegistrationDto.setImageUrl("http://example.com/image.jpg");

        updateDeviceDto = new UpdateDeviceDto();
        updateDeviceDto.setName("Updated Device");
        updateDeviceDto.setType("Updated Type");
        updateDeviceDto.setBrand("Updated Brand");
        updateDeviceDto.setImageUrl("http://example.com/updated.jpg");
    }

    @Test
    void testGetDevices() {
        List<Device> devices = List.of(testDevice);

        when(deviceService.findDeviceByCriteria(any(), any())).thenReturn(devices);

        ResponseEntity<List<Device>> response = deviceController.getDevices(Optional.empty(), Optional.empty());

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(devices, response.getBody());
        assertEquals(testDevice, response.getBody().get(0));
        verify(deviceService, times(1)).findDeviceByCriteria(any(Optional.class), any(Optional.class));
    }

    @Test
    void testGetDeviceById() {
        when(deviceService.getDeviceById(1)).thenReturn(testDevice);

        ResponseEntity<Device> response = deviceController.getDeviceById(1);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(testDevice, response.getBody());
        verify(deviceService, times(1)).getDeviceById(1);
    }

    @Test
    void testUpdateDevice() {
        Device updatedDevice = new Device();
        updatedDevice.setId(1);
        updatedDevice.setName("Updated Device");
        updatedDevice.setType("Updated Type");
        updatedDevice.setBrand("Updated Brand");
        updatedDevice.setImageUrl("http://example.com/updated.jpg");

        when(deviceService.updateDevice(updateDeviceDto, 1)).thenReturn(updatedDevice);

        ResponseEntity<Device> response = deviceController.updateDevice(updateDeviceDto, 1);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(updatedDevice, response.getBody());
        verify(deviceService, times(1)).updateDevice(updateDeviceDto, 1);
    }

    @Test
    void testCreateDevice() {
        when(deviceService.register(deviceRegistrationDto)).thenReturn(testDevice);

        ResponseEntity<Device> response = deviceController.createDevice(deviceRegistrationDto);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals(testDevice, response.getBody());
        verify(deviceService, times(1)).register(deviceRegistrationDto);
    }
}