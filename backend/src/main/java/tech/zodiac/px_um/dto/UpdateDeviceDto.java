package tech.zodiac.px_um.dto;

public class UpdateDeviceDto {
    private String name;
    private String type;
    private String brand;
    private String imageUrl;

    public UpdateDeviceDto() {

    }

    public UpdateDeviceDto(String name, String type, String brand, String imageUrl) {
        this.name = name;
        this.type = type;
        this.brand = brand;
        this.imageUrl = imageUrl;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
