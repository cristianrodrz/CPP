package tech.zodiac.px_um;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PxUmApplication {

	public static void main(String[] args) {
		SpringApplication.run(PxUmApplication.class, args);
	}

}
