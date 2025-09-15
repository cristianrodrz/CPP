package tech.zodiac.epicwriter.domain;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "observation_events")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ObservationEvent {

  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String resourceType;     // "Observation"
  private String observationId;    // FHIR id

  @Enumerated(EnumType.STRING)
  private Status status;           // PENDING / PROCESSED / FAILED

  @Lob @Column(columnDefinition = "LONGTEXT")
  private String payload;          // raw JSON

  private Instant receivedAt;

  public enum Status { PENDING, PROCESSED, FAILED }
}

