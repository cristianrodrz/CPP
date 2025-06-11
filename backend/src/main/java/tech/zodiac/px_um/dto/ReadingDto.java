package tech.zodiac.px_um.dto;

import java.util.Map;

public class ReadingDto {
    private Map<String, Object> details;

    public ReadingDto() {
    }

    public ReadingDto(Map<String, Object> details) {
        this.details = details;
    }

    public Map<String, Object> getDetails() {
        return details;
    }

    public void setDetails(Map<String, Object> details) {
        this.details = details;
    }
}
