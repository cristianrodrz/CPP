package tech.zodiac.px_um.fhir.model;

public class CodeableConcept {
    private String text;

    public CodeableConcept() {}

    public CodeableConcept(String text) {
        this.text = text;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
