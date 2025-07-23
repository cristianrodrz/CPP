package tech.zodiac.px_um.fhir;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import org.hl7.fhir.r4.model.Observation;
import ca.uhn.fhir.context.FhirContext;
import ca.uhn.fhir.parser.IParser;

/**
 * Service to handle FHIR Observation operations with Aidbox server
 */
@Service
public class FhirObservationService {

    // private final String aidboxUrl = "http://184.107.4.32:8101/fhir/Patient";
    // private final String bearerToken = "Basic c3ByaW5nOnN1bW1lcg==";

    // private final String observationUrl =
    // "http://localhost:8101/fhir/Observation";
    private final String observationUrl = "http://host.docker.internal:8101/fhir/Observation";
    private final String bearerToken = "Basic cm9vdDpoWnBCMkphbE50";
    private final FhirContext fhirContext;
    private final IParser jsonParser;

    public FhirObservationService() {
        this.fhirContext = FhirContext.forR4();
        this.jsonParser = fhirContext.newJsonParser();
    }

    /**
     * Send observation to Aidbox FHIR server using HAPI FHIR serialization
     */
    public ResponseEntity<String> createObservationOnFhirServer(Observation observation) {
        try {
            RestTemplate restTemplate = new RestTemplate();

            // Serialize the HAPI FHIR Observation to JSON
            String observationJson = jsonParser.encodeResourceToString(observation);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType("application/fhir+json"));
            headers.set("Authorization", bearerToken);

            HttpEntity<String> request = new HttpEntity<>(observationJson, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(
                    observationUrl,
                    request,
                    String.class);

            return response;
        } catch (Exception e) {
            throw new RuntimeException("Failed to create observation on FHIR server: " + e.getMessage(), e);
        }
    }
}
