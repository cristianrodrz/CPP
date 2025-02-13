package tech.zodiac.px_um.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import tech.zodiac.px_um.dto.ForgotPasswordDto;
import tech.zodiac.px_um.service.PasswordService;

@RestController
public class PasswordController {

    @Autowired
    private PasswordService passwordService;

    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(@Valid @RequestBody ForgotPasswordDto forgotPasswordDto) {
        return ResponseEntity.ok(passwordService.forgotPassword(forgotPasswordDto.getEmail()));
    }
}
