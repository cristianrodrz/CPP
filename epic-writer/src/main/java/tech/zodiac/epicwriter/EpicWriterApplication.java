package tech.zodiac.epicwriter;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class EpicWriterApplication {
  public static void main(String[] args) {
    SpringApplication.run(EpicWriterApplication.class, args);
  }
}
