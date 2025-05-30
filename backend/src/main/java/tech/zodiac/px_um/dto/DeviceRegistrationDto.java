package tech.zodiac.px_um.dto;

import jakarta.validation.constraints.NotBlank;

public class DeviceRegistrationDto {
    @NotBlank(message = "Name is required.")
    private String name;
    @NotBlank(message = "Image URL is required.")
    private String imageUrl;

    public DeviceRegistrationDto(String name, String imageUrl) {
        this.name = name;
        this.imageUrl = imageUrl;
    }

    public DeviceRegistrationDto() {

    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
