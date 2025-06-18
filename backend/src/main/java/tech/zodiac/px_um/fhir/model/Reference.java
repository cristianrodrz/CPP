package tech.zodiac.px_um.fhir.model;

public class Reference {
    private String reference;

    public Reference() {}

    public Reference(String reference) {
        this.reference = reference;
    }

    public String getReference() {
        return reference;
    }

    public void setReference(String reference) {
        this.reference = reference;
    }
}
