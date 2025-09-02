package tech.zodiac.px_um.service;

import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;

import tech.zodiac.px_um.dto.*;
import tech.zodiac.px_um.exception.DeviceNotFoundException;
import tech.zodiac.px_um.model.Device;
import tech.zodiac.px_um.repository.DeviceRepository;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.util.*;

@ExtendWith(MockitoExtension.class)
public class DeviceServiceTest {
    private static final int DEVICES_PER_PAGE = 5;

    @Mock
    private DeviceRepository deviceRepository;

    @InjectMocks
    private DeviceService deviceService;

    private Device testDevice;
    private String deviceName;
    private String deviceType;
    private String deviceBrand;
    private String deviceImage;

    @Captor
    private ArgumentCaptor<Pageable> pageableCaptor;

    @BeforeEach
    void setUp() {
        deviceName = "New Device";
        deviceType = "New Type";
        deviceBrand = "Brand";
        deviceImage = "Image URL";

        testDevice = new Device(deviceName, deviceType, deviceBrand, deviceImage);
        testDevice.setId(1);
    }

    void assertDevice(Device device) {
        assertEquals(deviceName, device.getName());
        assertEquals(deviceType, device.getType());
        assertEquals(deviceBrand, device.getBrand());
        assertEquals(deviceImage, device.getImageUrl());
    }

    @Test
    void register_NewDevice_Success() {
        DeviceRegistrationDto dto = new DeviceRegistrationDto(deviceName, deviceType, deviceBrand, deviceImage);
        when(deviceRepository.save(any(Device.class))).thenReturn(testDevice);

        Device savedDevice = deviceService.register(dto);

        assertNotNull(savedDevice);
        assertDevice(savedDevice);

        verify(deviceRepository).save(any(Device.class));
    }

    @Test
    void getDeviceById_ExistingDevice_ReturnsDevice() {
        when(deviceRepository.findById(1)).thenReturn(Optional.of(testDevice));
        Device result = deviceService.getDeviceById(1);

        assertNotNull(result);
        assertDevice(result);

        verify(deviceRepository).findById(1);
    }

    @Test
    void getDeviceById_NonExistentDevice_ThrowsException() {
        when(deviceRepository.findById(99)).thenReturn(Optional.empty());
        assertThrowsExactly(DeviceNotFoundException.class, () -> deviceService.getDeviceById(99));

        verify(deviceRepository).findById(99);
    }

    @Test
    void getAllDevices_ReturnsDeviceList() {
        List<Device> devices = Arrays.asList(testDevice);
        when(deviceRepository.findAll()).thenReturn(devices);

        List<Device> result = deviceService.findAll();
        assertEquals(1, result.size());
        assertDevice(result.getFirst());

        verify(deviceRepository).findAll();
    }

    @Test
    void patchDevice_ExistingDevice_UpdatesAndReturnsDevice() {
        UpdateDeviceDto updateDto = new UpdateDeviceDto("Updated Name", "Updated Type", "Updated Brand",
                "Updated Image");
        when(deviceRepository.findById(1)).thenReturn(Optional.of(testDevice));
        when(deviceRepository.save(any(Device.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Device result = deviceService.updateDevice(updateDto, Integer.valueOf(1));

        assertEquals("Updated Name", result.getName());
        assertEquals("Updated Type", result.getType());
        assertEquals("Updated Brand", result.getBrand());
        assertEquals("Updated Image", result.getImageUrl());

        verify(deviceRepository).findById(1);
        verify(deviceRepository).save(any(Device.class));
    }

    @Test
    void patchDevice_NonExistentDevice_ThrowsException() {
        UpdateDeviceDto updateDto = new UpdateDeviceDto("Name", "Type", "Brand", "Image");

        when(deviceRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(DeviceNotFoundException.class, () -> deviceService.updateDevice(updateDto, Integer.valueOf(99)));

        verify(deviceRepository).findById(99);
        verify(deviceRepository, never()).save(any());
    }

    @Test
    void findDeviceByCriteria_AllPages_ReturnsAllDevices() {
        List<Device> expectedDevices = Collections.singletonList(testDevice);
        when(deviceRepository.findByName(eq("Test Device"), eq(Pageable.unpaged()))).thenReturn(expectedDevices);

        List<Device> result = deviceService.findDeviceByCriteria(Optional.of("all"), Optional.of("Test Device"));

        assertEquals(expectedDevices.size(), result.size(), "Returned device count mismatch");
        verify(deviceRepository).findByName(eq("Test Device"), eq(Pageable.unpaged()));
    }

    @Test
    void findDeviceByCriteria_Paginated_ReturnsPageOfDevices() {
        List<Device> expectedDevices = Collections.singletonList(testDevice);
        when(deviceRepository.findByName(eq("Test Device"), any(Pageable.class))).thenReturn(expectedDevices);

        List<Device> result = deviceService.findDeviceByCriteria(Optional.of("1"), Optional.of("Test Device"));

        assertEquals(expectedDevices.size(), result.size(), "Returned device count mismatch");

        verify(deviceRepository).findByName(eq("Test Device"), pageableCaptor.capture());
        Pageable captured = pageableCaptor.getValue();

        assertEquals(1, captured.getPageNumber(), "Incorrect page number");
        assertEquals(DEVICES_PER_PAGE, captured.getPageSize(), "Incorrect page size");
    }

    @Test
    void findDeviceByCriteria_NoPageProvided_DefaultsToPageZero() {
        List<Device> expectedDevices = Collections.singletonList(testDevice);
        when(deviceRepository.findByName(eq("Test Device"), any(Pageable.class))).thenReturn(expectedDevices);

        List<Device> result = deviceService.findDeviceByCriteria(Optional.empty(), Optional.of("Test Device"));

        assertEquals(expectedDevices.size(), result.size(), "Returned device count mismatch");

        verify(deviceRepository).findByName(eq("Test Device"), pageableCaptor.capture());
        Pageable captured = pageableCaptor.getValue();

        assertEquals(0, captured.getPageNumber(), "Incorrect default page number");
        assertEquals(DEVICES_PER_PAGE, captured.getPageSize(), "Incorrect page size");
    }

    @Test
    void findDeviceByCriteria_NoNameProvided_PassesNullToRepository() {
        when(deviceRepository.findByName(eq(null), any(Pageable.class))).thenReturn(Collections.emptyList());

        List<Device> result = deviceService.findDeviceByCriteria(Optional.empty(), Optional.empty());

        assertTrue(result.isEmpty(), "Expected empty device list");

        verify(deviceRepository).findByName(eq(null), pageableCaptor.capture());
        Pageable captured = pageableCaptor.getValue();

        assertEquals(0, captured.getPageNumber(), "Incorrect default page number");
        assertEquals(DEVICES_PER_PAGE, captured.getPageSize(), "Incorrect page size");
    }
}
