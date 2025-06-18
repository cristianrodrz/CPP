package tech.zodiac.px_um.fhir.model;

public class Quantity {
    private Double value;
    private String unit;
    private String system;
    private String code;

    public Quantity() {}

    public Quantity(Double value, String unit) {
        this.value = value;
        this.unit = unit;
        this.system = "http://unitsofmeasure.org";
        this.code = unit;
    }

    public Double getValue() {
        return value;
    }

    public void setValue(Double value) {
        this.value = value;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public String getSystem() {
        return system;
    }

    public void setSystem(String system) {
        this.system = system;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }
}
