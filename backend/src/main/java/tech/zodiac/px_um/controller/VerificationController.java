package tech.zodiac.px_um.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import tech.zodiac.px_um.dto.VerificationDto;
import tech.zodiac.px_um.service.VerificationService;

@RestController
public class VerificationController {

    @Autowired
    private VerificationService verificationService;

    @PostMapping("/verify-link")
    public ResponseEntity<String> getVerifyLink(@Valid @RequestBody VerificationDto verificationDto){
        return ResponseEntity.ok(verificationService.generateVerificationToken(verificationDto.getEmail()));
    }

}
