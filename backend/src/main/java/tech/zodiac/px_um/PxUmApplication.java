package tech.zodiac.px_um;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

import tech.zodiac.px_um.config.LocalFileStorageProperties;

@SpringBootApplication
@EnableScheduling
@EnableConfigurationProperties(LocalFileStorageProperties.class)
public class PxUmApplication {

	public static void main(String[] args) {
		SpringApplication.run(PxUmApplication.class, args);
	}

}
