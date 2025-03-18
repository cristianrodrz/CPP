package tech.zodiac.px_um.service;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import tech.zodiac.px_um.dto.UpdateUserDto;
import tech.zodiac.px_um.dto.UserRegistrationDto;
import tech.zodiac.px_um.exception.JwtValidationException;
import tech.zodiac.px_um.exception.UserServiceException;
import tech.zodiac.px_um.model.*;
import tech.zodiac.px_um.model.LogRequest;
import tech.zodiac.px_um.repository.PasswordResetLogRepository;
import tech.zodiac.px_um.repository.UserRepository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private VerificationService verificationService;

    @Autowired
    private UserActionLogService userActionLogService;

    @Autowired
    private PasswordResetLogService passwordResetLogService;

    private final Integer USERS_PER_PAGE = 5;

    public User register(UserRegistrationDto user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new RuntimeException("User with the email " + user.getEmail() + " already exists.");
        }
        User userEntity = new User(
                user.getName(),
                user.getEmail(),
                passwordEncoder.encode(user.getPassword()));

        User savedUser = userRepository.save(userEntity);

        userActionLogService.addUserActionLog(savedUser, ActionType.USER_CREATION, Status.SUCCESS, "User Registered", null);

        return savedUser;
    }

    public List<User> findUsersByCriteria(Optional<String> page, Optional<String> roleOptional, Optional<String> nameOptional) {
        Pageable pageable;

        if (page.isPresent()) {
            String pageString = page.get();
            if (pageString.equalsIgnoreCase("all"))
                pageable = Pageable.unpaged();
            else {
                int pageNumber = Integer.parseInt(pageString) - 1;
                pageable = PageRequest.of(pageNumber, USERS_PER_PAGE);
            }
        } else {
            pageable = PageRequest.of(0, USERS_PER_PAGE);
        }

        Role role = roleOptional.map(s -> Role.valueOf(s.toUpperCase())).orElse(null);
        String name = nameOptional.orElse(null);

        return userRepository.findAllByRoleAndName(role, name, pageable);
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public User getUserById(Integer userId) {
        return userRepository.findById(userId).orElseThrow(() -> new UserServiceException("User not found", "USER_NOT_FOUND"));
    }

    public User updateUser(UpdateUserDto updateUserDto, Integer actionUserId, Integer targetUserId) {
        StringBuilder detailMessage = new StringBuilder();

        User storedUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new UserServiceException("User not found", "USER_NOT_FOUND"));

        if (!storedUser.getId().equals(actionUserId)) {
            String errorMessage = "Update Other User detail is forbidden";

            userActionLogService.addUserActionLog(storedUser, ActionType.PROFILE_UPDATE, Status.FAILURE, errorMessage, null);

            throw new UserServiceException(errorMessage, "UPDATE_OTHER_USER_FORBIDDEN");
        }

        Optional.ofNullable(updateUserDto.getName()).ifPresent(name -> {
            if (name.isBlank())
                throw new UserServiceException("Name cannot be blank", "NAME_NOT_BLANK");
            else {
                detailMessage.append("username from '" + storedUser.getName() + "' to '" + name+ "' ");
                storedUser.setName(name);
            }
        });
        Optional.ofNullable(updateUserDto.getEmail()).ifPresent(email -> {
                    if (email.isBlank())
                        throw new UserServiceException("Email cannot be blank", "EMAIL_NOT_BLANK");
                    else {
                        detailMessage.append(", email from '" + storedUser.getEmail() + "' to '" + email + "' ");
                        storedUser.setEmail(email);
                    }
                }
        );

        User savedUser = userRepository.save(storedUser);

        // log
        userActionLogService.addUserActionLog(savedUser, ActionType.PROFILE_UPDATE, Status.SUCCESS, detailMessage.toString(), null);

        return savedUser;
    }

    //will return both access and refresh tokens
    public Map<String, String> login(String email, String password, HttpServletRequest request, HttpServletResponse response) {
        String detailMessage;
        String remoteAddr = request.getRemoteAddr();

        User user = userRepository.findByEmail(email).orElseThrow(() -> new UserServiceException("User Not Found", "USER_NOT_FOUND"));
        if (!user.isActive()) {
            detailMessage = "User is Deactivated";

            userActionLogService.addUserActionLog(user, ActionType.LOGIN, Status.FAILURE, "reason: " + detailMessage, remoteAddr);

            throw new UserServiceException(detailMessage, "USER_DEACTIVATE");
        }
        if (!passwordEncoder.matches(password, user.getPassword())) {
            detailMessage = "Invalid Password";

            userActionLogService.addUserActionLog(user, ActionType.LOGIN, Status.FAILURE, "reason: " + detailMessage, remoteAddr);

            throw new UserServiceException(detailMessage, "INVALID_PASSWORD");
        }
        Map<String, String> tokenMap = new HashMap<>(Map.of(
                "access_token", jwtService.generateAccessToken(user.getId()),
                "refresh_token", jwtService.generateRefreshToken(user.getId())
        ));

        detailMessage = "Login successful";
        userActionLogService.addUserActionLog(user, ActionType.LOGIN, Status.SUCCESS, detailMessage, remoteAddr);

        return tokenMap;
    }

    //will only return the access token, as the refresh token is only used to generate a new access token
    public Map<String, String> refreshAccessToken(String refreshToken) {
        Integer userId = jwtService.extractUserId(refreshToken);
        if (!jwtService.validateRefreshToken(refreshToken, userId)) {
            throw new JwtValidationException("Invalid refresh token", "INVALID_REFRESH_TOKEN");
        }
        User user = userRepository.findById(userId).orElseThrow(() -> new UserServiceException("User not found", "USER_NOT_FOUND"));
        String accessToken = jwtService.generateAccessToken(user.getId());
        Map<String, String> tokenMap = new HashMap<>();
        tokenMap.put("access_token", accessToken);
        return tokenMap;
    }

    public void deactivateUserById(Integer userId, Integer actionUserId) {
        User actionUser = userRepository.findById(actionUserId).orElseThrow(() -> new UserServiceException("Action User not found", "USER_NOT_FOUND"));
        User deactivateUser = userRepository.findById(userId).orElseThrow(() -> new UserServiceException("Target User not found", "USER_NOT_FOUND"));
        if (actionUser.getRole() == Role.ADMIN) {
            if (deactivateUser.isActive()) {
                throw new UserServiceException("User is already deactivated", "USER_ALREADY_DEACTIVATED");
            }
            deactivateUser.setActive(false);
            userRepository.save(deactivateUser);
        } else {
            throw new UserServiceException("NonAuthorized Access", "ACCESS_DENIED");
        }
    }

    public void activateUserById(Integer userId, Integer actionUserId) {
        User actionUser = userRepository.findById(actionUserId).orElseThrow(() -> new UserServiceException("Action User not found", "USER_NOT_FOUND"));
        User activateUser = userRepository.findById(userId).orElseThrow(() -> new UserServiceException("Activate User not found", "USER_NOT_FOUND"));
        if (actionUser.getRole() == Role.ADMIN) {
            if (activateUser.isActive()) {
                throw new UserServiceException("User is already activated", "USER_ALREADY_ACTIVATED");

            }
            activateUser.setActive(true);
            userRepository.save(activateUser);
        } else {
            throw new UserServiceException("NonAuthorized Access", "ACCESS_DENIED");
        }
    }

    public void changePassword(Integer userId, String currentPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserServiceException("User not found", "USER_NOT_FOUND"));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new UserServiceException("Incorrect current password", "INCORRECT_PASSWORD");
        }

        if (!isValidPassword(newPassword)) {
            throw new UserServiceException("New password does not meet security requirements", "WEAK_PASSWORD");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        passwordResetLogService.addPasswordResetLog(user, PasswordEventType.PASSWORD_CHANGED);

        jwtService.deleteRefreshTokenByUserId(userId);
    }

    private boolean isValidPassword(String password) {
        return password.length() >= 8;
    }

    public String logout(String refreshToken) {
        jwtService.deleteRefreshToken(refreshToken);
        return "Logout successful";
    }


}
