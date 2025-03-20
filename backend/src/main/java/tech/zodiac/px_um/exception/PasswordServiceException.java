package tech.zodiac.px_um.exception;

public class PasswordServiceException extends RuntimeException {
    private final String errorCode;
    public PasswordServiceException(String message,String errorCode) {
        super(message);
        this.errorCode = errorCode;
    }
    public String getErrorCode() {
        return errorCode;
    }
}
