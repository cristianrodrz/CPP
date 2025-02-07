package tech.zodiac.px_um.dto;

import jakarta.validation.constraints.NotNull;

public class UserIdDto {
    @NotNull
    private Integer id;

    // Getter and Setter
    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }
}
