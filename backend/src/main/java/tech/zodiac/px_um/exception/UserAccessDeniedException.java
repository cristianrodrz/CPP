package tech.zodiac.px_um.exception;

public class UserAccessDeniedException extends AuthException {
    public UserAccessDeniedException(String message) {
        super(message);
    }
}
