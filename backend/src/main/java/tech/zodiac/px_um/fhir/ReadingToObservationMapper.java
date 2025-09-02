package tech.zodiac.px_um.fhir;

import org.springframework.stereotype.Service;
import org.hl7.fhir.r4.model.Observation;
import org.hl7.fhir.r4.model.CodeableConcept;
import org.hl7.fhir.r4.model.Coding;
import org.hl7.fhir.r4.model.Quantity;
import org.hl7.fhir.r4.model.Annotation;
import org.hl7.fhir.r4.model.Reference;
import tech.zodiac.px_um.model.Reading;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.List;
import java.util.ArrayList;
import java.util.Date;

/**
 * Service to map Reading data to FHIR Observation
 */
@Service
public class ReadingToObservationMapper {

    /**
     * Convert a Reading entity to a FHIR Observation using HAPI FHIR
     */
    public Observation readingToObservation(Reading reading) {
        if (reading == null) {
            return null;
        }

        Map<String, Object> details = reading.getDetails();
        if (details == null || !details.containsKey("deviceReading")) {
            return createFallbackObservation();
        }

        Map<String, Object> deviceReading = (Map<String, Object>) details.get("deviceReading");
        Date effectiveDateTime = extractTimestamp(details);

        // Check if this is pulse oximetry data
        if (isPulseOximetryReading(deviceReading)) {
            return createPulseOximetryObservation(deviceReading, details, effectiveDateTime);
        }

        // Check if this is body scale data
        if (isBodyScaleReading(deviceReading)) {
            return createBodyScaleObservation(deviceReading, details, effectiveDateTime);
        }

        // TODO: Check other device types like blood pressure monitors or glucose meters

        // Fallback for unknown device types
        return createGenericObservation(deviceReading, details, effectiveDateTime);
    }


    /**
     * Extract timestamp from device reading or use current time
     */
    private Date extractTimestamp(Map<String, Object> details) {
        if (details.containsKey("deviceReading")) {
            Map<String, Object> deviceReading = (Map<String, Object>) details.get("deviceReading");
            if (deviceReading.containsKey("timestamp")) {
                try {
                    String timestampStr = deviceReading.get("timestamp").toString();
                    // Parse ISO timestamp to Date
                    LocalDateTime localDateTime = LocalDateTime.parse(timestampStr, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
                    return Timestamp.valueOf(localDateTime);
                } catch (Exception e) {
                    // If parsing fails, use current time
                    return new Date();
                }
            }
        }
        return new Date();
    }


    /**
     * Check if the device reading contains pulse oximetry data
     */
    private boolean isPulseOximetryReading(Map<String, Object> deviceReading) {
        return deviceReading.containsKey("bloodOxygen") ||
               deviceReading.containsKey("pulseRate") ||
               deviceReading.containsKey("pi");
    }

    /**
     * Check if the device reading contains body scale data
     */
    private boolean isBodyScaleReading(Map<String, Object> deviceReading) {
        return deviceReading.containsKey("weight") ||
               deviceReading.containsKey("bmi") ||
               deviceReading.containsKey("bodyFat");
    }

    /**
     * Create a comprehensive pulse oximetry FHIR Observation using HAPI FHIR
     */
    private Observation createPulseOximetryObservation(Map<String, Object> deviceReading,
                                                      Map<String, Object> details,
                                                      Date effectiveDateTime) {
        // Observation will be populated with details such as:
        // - code: The type of observation.
        // - note: Additional information or context.
        // - device: (Measurement) device.
        // - status: The status of the observation (e.g., final).
        // - component[]: For multi-part observations.
        // - effectiveDateTime: The time of the observation.
        Observation observation = new Observation();

        // Set status
        observation.setStatus(Observation.ObservationStatus.FINAL);

        // Set effectiveDateTime
        observation.setEffective(new org.hl7.fhir.r4.model.DateTimeType(effectiveDateTime));

        // Set main observation code for pulse oximetry
        CodeableConcept code = new CodeableConcept();
        code.setText("Pulse oximetry panel");
        Coding coding = new Coding();
        coding.setSystem("http://loinc.org");
        coding.setCode("59408-5");
        coding.setDisplay("Oxygen saturation in Arterial blood by Pulse oximetry");
        code.addCoding(coding);
        observation.setCode(code);

        // Create components for each measurement
        List<Observation.ObservationComponentComponent> components = new ArrayList<>();

        // Blood oxygen saturation
        if (deviceReading.containsKey("bloodOxygen")) {
            Double bloodOxygen = ((Number) deviceReading.get("bloodOxygen")).doubleValue();

            Observation.ObservationComponentComponent oxygenComponent = new Observation.ObservationComponentComponent();
            CodeableConcept oxygenCode = new CodeableConcept();
            oxygenCode.setText("Oxygen saturation");
            Coding oxygenCoding = new Coding();
            oxygenCoding.setSystem("http://loinc.org");
            oxygenCoding.setCode("2708-6");
            oxygenCoding.setDisplay("Oxygen saturation in Arterial blood");
            oxygenCode.addCoding(oxygenCoding);
            oxygenComponent.setCode(oxygenCode);

            Quantity oxygenQuantity = new Quantity();
            oxygenQuantity.setValue(bloodOxygen);
            oxygenQuantity.setUnit("%");
            oxygenQuantity.setSystem("http://unitsofmeasure.org");
            oxygenQuantity.setCode("%");
            oxygenComponent.setValue(oxygenQuantity);

            components.add(oxygenComponent);
        }

        // Pulse rate
        if (deviceReading.containsKey("pulseRate")) {
            Double pulseRate = ((Number) deviceReading.get("pulseRate")).doubleValue();

            Observation.ObservationComponentComponent pulseComponent = new Observation.ObservationComponentComponent();
            CodeableConcept pulseCode = new CodeableConcept();
            pulseCode.setText("Heart rate");
            Coding pulseCoding = new Coding();
            pulseCoding.setSystem("http://loinc.org");
            pulseCoding.setCode("8867-4");
            pulseCoding.setDisplay("Heart rate");
            pulseCode.addCoding(pulseCoding);
            pulseComponent.setCode(pulseCode);

            Quantity pulseQuantity = new Quantity();
            pulseQuantity.setValue(pulseRate);
            pulseQuantity.setUnit("/min");
            pulseQuantity.setSystem("http://unitsofmeasure.org");
            pulseQuantity.setCode("/min");
            pulseComponent.setValue(pulseQuantity);

            components.add(pulseComponent);
        }

        // Perfusion Index (PI)
        if (deviceReading.containsKey("pi")) {
            Double pi = ((Number) deviceReading.get("pi")).doubleValue();

            Observation.ObservationComponentComponent piComponent = new Observation.ObservationComponentComponent();
            CodeableConcept piCode = new CodeableConcept();
            piCode.setText("Perfusion index");
            Coding piCoding = new Coding();
            piCoding.setSystem("http://snomed.info/sct");
            piCoding.setCode("431314004");
            piCoding.setDisplay("Perfusion index");
            piCode.addCoding(piCoding);
            piComponent.setCode(piCode);

            Quantity piQuantity = new Quantity();
            piQuantity.setValue(pi);
            piQuantity.setUnit("%");
            piQuantity.setSystem("http://unitsofmeasure.org");
            piQuantity.setCode("%");
            piComponent.setValue(piQuantity);

            components.add(piComponent);
        }

        // Set component[]
        observation.setComponent(components);

        // Add device metadata and user notes
        addDeviceMetadataAndNotes(observation, details);

        return observation;
    }



    /**
     * Create body scale observation using HAPI FHIR
     */
    private Observation createBodyScaleObservation(Map<String, Object> deviceReading,
                                                  Map<String, Object> details,
                                                  Date effectiveDateTime) {
        Observation observation = new Observation();
        observation.setStatus(Observation.ObservationStatus.FINAL);
        observation.setEffective(new org.hl7.fhir.r4.model.DateTimeType(effectiveDateTime));

        // Handle body scale data (weight is primary measurement)
        if (deviceReading.containsKey("weight")) {
            Double weight = ((Number) deviceReading.get("weight")).doubleValue();
            String unit = deviceReading.containsKey("unit") ?
                deviceReading.get("unit").toString() : "kg";

            Quantity quantity = new Quantity();
            quantity.setValue(weight);
            quantity.setUnit(unit);
            quantity.setSystem("http://unitsofmeasure.org");
            quantity.setCode(unit);
            observation.setValue(quantity);

            CodeableConcept code = new CodeableConcept();
            code.setText("Body Weight");
            observation.setCode(code);
        }

        addDeviceMetadataAndNotes(observation, details);
        return observation;
    }

    /**
     * Create generic observation for unknown device types using HAPI FHIR
     */
    private Observation createGenericObservation(Map<String, Object> deviceReading,
                                                Map<String, Object> details,
                                                Date effectiveDateTime) {
        Observation observation = new Observation();
        observation.setStatus(Observation.ObservationStatus.FINAL);
        observation.setEffective(new org.hl7.fhir.r4.model.DateTimeType(effectiveDateTime));

        CodeableConcept code = new CodeableConcept();
        code.setText("Health Reading");
        observation.setCode(code);

        // Set a generic reading indicator
        Quantity quantity = new Quantity();
        quantity.setValue(1.0);
        quantity.setUnit("reading");
        quantity.setSystem("http://unitsofmeasure.org");
        quantity.setCode("reading");
        observation.setValue(quantity);

        addDeviceMetadataAndNotes(observation, details);
        return observation;
    }

    /**
     * Create fallback observation when no device reading data is available using HAPI FHIR
     */
    private Observation createFallbackObservation() {
        Observation observation = new Observation();
        observation.setStatus(Observation.ObservationStatus.FINAL);
        observation.setEffective(new org.hl7.fhir.r4.model.DateTimeType(new Date()));

        CodeableConcept code = new CodeableConcept();
        code.setText("Health Reading");
        observation.setCode(code);

        Quantity quantity = new Quantity();
        quantity.setValue(1.0);
        quantity.setUnit("reading");
        quantity.setSystem("http://unitsofmeasure.org");
        quantity.setCode("reading");
        observation.setValue(quantity);

        return observation;
    }

    /**
     * Add device metadata and user notes to the observation using proper FHIR R4 structure
     */
    private void addDeviceMetadataAndNotes(Observation observation, Map<String, Object> details) {
        // Add device metadata to device field
        addDeviceReference(observation, details);

        // Add user notes to note field
        addUserNotes(observation, details);
    }

    /**
     * Add device metadata to the observation device field using FHIR Reference
     */
    private void addDeviceReference(Observation observation, Map<String, Object> details) {
        if (!details.containsKey("tags")) {
            return;
        }

        Map<String, Object> tags = (Map<String, Object>) details.get("tags");
        StringBuilder deviceDisplayBuilder = new StringBuilder();

        // Build device display string from metadata
        if (tags.containsKey("device type")) {
            deviceDisplayBuilder.append(tags.get("device type"));
        }
        if (tags.containsKey("device model")) {
            if (deviceDisplayBuilder.length() > 0) deviceDisplayBuilder.append(" ");
            deviceDisplayBuilder.append(tags.get("device model"));
        }

        // Only create device reference if we have device information
        if (deviceDisplayBuilder.length() > 0) {
            Reference deviceReference = new Reference();
            deviceReference.setDisplay(deviceDisplayBuilder.toString());

            // Add additional device metadata as reference identifier if available
            if (tags.containsKey("measurement type")) {
                deviceReference.setType(tags.get("measurement type").toString());
            }

            observation.setDevice(deviceReference);
        }
    }

    /**
     * Add user notes to the observation note field using FHIR Annotation
     */
    private void addUserNotes(Observation observation, Map<String, Object> details) {
        if (!details.containsKey("additionalNotes")) {
            return;
        }

        String userNotes = details.get("additionalNotes").toString();
        if (userNotes != null && !userNotes.trim().isEmpty()) {
            Annotation annotation = new Annotation();
            annotation.setText(userNotes);
            observation.addNote(annotation);
        }
    }
}
