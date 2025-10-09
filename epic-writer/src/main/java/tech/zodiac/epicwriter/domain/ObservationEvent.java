package tech.zodiac.epicwriter.domain;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(
    name = "observation_events",
    indexes = {
        @Index(name = "idx_obs_id", columnList = "observation_id")  // create index for observation_id
    }
)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ObservationEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** FHIR source tpye，normally "Observation" */
    @Column(name = "resource_type", length = 32, nullable = false)
    private String resourceType;

    /** FHIR Observation's id（contain index，easy to existsByObservationId query） */
    @Column(name = "observation_id", length = 128 /*or 256*/, nullable = true)
    private String observationId;

    /** Event status */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    @Builder.Default
    private Status status = Status.PENDING;

    /** raw JSON workload（MySQL use LONGTEXT to store） */
    @Lob
    @Column(name = "payload", columnDefinition = "LONGTEXT", nullable = false)
    private String payload;

    /** receiving time（default as current time） */
    @Column(name = "received_at", nullable = false)
    private Instant receivedAt;

    public enum Status { PENDING, PROCESSED, FAILED, SUCCESS, QUEUED_NO_PATIENT, ERROR_4XX, ERROR_5XX }

    @Column(name = "error_message", length = 1024)
    private String errorMessage;

    @Column(name = "epic_response", columnDefinition = "TEXT")
    private String epicResponse;

    /** when not upload receivedAt, automatic fill out current time */
    @PrePersist
    protected void onCreate() {
        if (receivedAt == null) {
            receivedAt = Instant.now();
        }
    }
}


