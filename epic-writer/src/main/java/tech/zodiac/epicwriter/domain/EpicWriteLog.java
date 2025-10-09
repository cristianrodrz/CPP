package tech.zodiac.epicwriter.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "epic_write_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EpicWriteLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "status", length = 32, nullable = false)
    private String status; // Attempting, Success, Failed, Retrying

    @Column(name = "event", length = 32, nullable = false)
    private String event; // Authenticating, WritingObservation

    @Column(name = "ObservationId", length = 1024)
    private String message; // Optional additional info about the log

    @Column(name = "created_at", nullable = false)
    private Instant createdAt; // Timestamp of the log

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now(); // Set created timestamp before saving
    }
}