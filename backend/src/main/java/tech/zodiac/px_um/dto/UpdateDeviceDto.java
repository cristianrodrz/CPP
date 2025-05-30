package tech.zodiac.px_um.dto;

public class UpdateDeviceDto {
    private String name;
    private String imageUrl;

    public UpdateDeviceDto() {

    }

    public UpdateDeviceDto(String name, String imageUrl) {
        this.name = name;
        this.imageUrl = imageUrl;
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
