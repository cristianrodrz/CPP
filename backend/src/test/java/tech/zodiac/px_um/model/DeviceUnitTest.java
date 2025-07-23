package tech.zodiac.px_um.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class DeviceUnitTest {

    @Test
    void testDefaultConstructor() {
        // When
        Device device = new Device();

        // Then
        assertNotNull(device);
        assertNull(device.getId());
        assertNull(device.getName());
        assertNull(device.getType());
        assertNull(device.getBrand());
        assertNull(device.getImageUrl());
    }

    @Test
    void testParameterizedConstructor() {
        // Given
        String name = "Test Device";
        String type = "Glucose Monitor";
        String brand = "MedTech";
        String imageUrl = "http://example.com/device.jpg";

        // When
        Device device = new Device(name, type, brand, imageUrl);

        // Then
        assertNotNull(device);
        assertEquals(name, device.getName());
        assertEquals(type, device.getType());
        assertEquals(brand, device.getBrand());
        assertEquals(imageUrl, device.getImageUrl());
        assertNull(device.getId());
    }

    @Test
    void testIdGetterAndSetter() {
        // Given
        Device device = new Device();
        Integer id = 1;

        // When
        device.setId(id);

        // Then
        assertEquals(id, device.getId());
    }

    @Test
    void testNameGetterAndSetter() {
        // Given
        Device device = new Device();
        String name = "Updated Device";

        // When
        device.setName(name);

        // Then
        assertEquals(name, device.getName());
    }

    @Test
    void testTypeGetterAndSetter() {
        // Given
        Device device = new Device();
        String type = "Blood Pressure Monitor";

        // When
        device.setType(type);

        // Then
        assertEquals(type, device.getType());
    }

    @Test
    void testBrandGetterAndSetter() {
        // Given
        Device device = new Device();
        String brand = "HealthCare";

        // When
        device.setBrand(brand);

        // Then
        assertEquals(brand, device.getBrand());
    }

    @Test
    void testImageUrlGetterAndSetter() {
        // Given
        Device device = new Device();
        String imageUrl = "http://example.com/updated.jpg";

        // When
        device.setImageUrl(imageUrl);

        // Then
        assertEquals(imageUrl, device.getImageUrl());
    }

    @Test
    void testAllSettersAndGetters() {
        // Given
        Device device = new Device();
        Integer id = 5;
        String name = "All-in-one Monitor";
        String type = "Multi-purpose";
        String brand = "HealthTech";
        String imageUrl = "http://example.com/all-in-one.jpg";

        // When
        device.setId(id);
        device.setName(name);
        device.setType(type);
        device.setBrand(brand);
        device.setImageUrl(imageUrl);

        // Then
        assertEquals(id, device.getId());
        assertEquals(name, device.getName());
        assertEquals(type, device.getType());
        assertEquals(brand, device.getBrand());
        assertEquals(imageUrl, device.getImageUrl());
    }
}