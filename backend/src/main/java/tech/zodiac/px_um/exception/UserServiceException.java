package tech.zodiac.px_um.exception;

import org.springframework.beans.factory.annotation.Autowired;
import tech.zodiac.px_um.service.UserActionLogService;

public class UserServiceException extends RuntimeException {
    private final String errorCode;

    public UserServiceException(String message, String errorCode) {
        super(message);
        this.errorCode = errorCode;
    }
    public String getErrorCode() {
        return errorCode;
    }
}
