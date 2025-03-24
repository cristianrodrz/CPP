package tech.zodiac.px_um.exception;

public class UserNotFoundException extends AuthException {
  public UserNotFoundException(String message) {
    super(message);
  }
}
