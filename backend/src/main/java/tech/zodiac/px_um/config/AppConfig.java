package tech.zodiac.px_um.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import tech.zodiac.px_um.service.HashingService;
import tech.zodiac.px_um.service.Sha256HashingService;

@Configuration
public class AppConfig {
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public HashingService hashingService() {
        return new Sha256HashingService();
    }
}
