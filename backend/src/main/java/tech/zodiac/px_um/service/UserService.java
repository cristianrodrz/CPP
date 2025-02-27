package tech.zodiac.px_um.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.server.ResponseStatusException;
import tech.zodiac.px_um.dto.UpdateUserDto;
import tech.zodiac.px_um.dto.UserRegistrationDto;
import tech.zodiac.px_um.exception.JwtValidationException;
import tech.zodiac.px_um.exception.UserServiceException;
import tech.zodiac.px_um.model.Role;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.model.VerificationToken;
import tech.zodiac.px_um.repository.UserRepository;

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

    private final Integer USERS_PER_PAGE = 5;

    public Map<String, Object> register(UserRegistrationDto user) {
        User userEntity = new User(
                user.getName(),
                user.getEmail(),
                passwordEncoder.encode(user.getPassword()));

        userRepository.save(userEntity);
        String tokenUrl = verificationService.generateVerificationToken(userEntity.getId());
        Map<String, Object> tokenMap = new HashMap<>();
        tokenMap.put("user",userEntity);
        tokenMap.put("token_url",tokenUrl);
        return  tokenMap;
    }

    public List<User> findUsersByCriteria(Optional<String> page, Optional<String> role, Optional<String> name) {

        Pageable pageable;

        if (page.isPresent()) {
            String pageString = page.get();
            if (pageString.equalsIgnoreCase("all"))
                pageable = Pageable.unpaged();
            else {
                int pageNumber = Integer.parseInt(pageString) - 1;
                pageable = PageRequest.of(pageNumber, USERS_PER_PAGE, Sort.by(Sort.Direction.ASC, "id"));
            }
        } else {
            pageable = PageRequest.of(0, USERS_PER_PAGE);
        }

        if (role.isPresent() && name.isPresent()) {
            return userRepository.findAllByRoleAndNameContainingIgnoreCase(Role.valueOf(role.get().toUpperCase()), name.get(), pageable);
        } else if (role.isPresent()) {
            return userRepository.findAllByRole(Role.valueOf(role.get().toUpperCase()), pageable);
        } else if (name.isPresent()) {
            return userRepository.findAllByNameContainingIgnoreCase(name.get(), pageable);
        } else {
            return userRepository.findAll(pageable).getContent();
        }
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public User getUserById(Integer userId) {
        return userRepository.findById(userId).orElseThrow(() -> new UserServiceException("User not found","USER_NOT_FOUND"));
    }

    public User updateUser(UpdateUserDto updateUserDto, Integer actionUserId, Integer targetUserId) {
        User storedUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new UserServiceException("User not found", "USER_NOT_FOUND"));

        if (!storedUser.getId().equals(actionUserId)) {
            throw new UserServiceException("Update Other User detail is forbidden", "UPDATE_OTHER_USER_FORBIDDEN");
        }

        Optional.ofNullable(updateUserDto.getName()).ifPresent(name -> {
            if (name.isBlank())
                throw new UserServiceException("Name cannot be blank", "NAME_NOT_BLANK");
            else
                storedUser.setName(name);
        });
        Optional.ofNullable(updateUserDto.getEmail()).ifPresent( email -> {
            if(email.isBlank())
                throw new UserServiceException("Email cannot be blank", "EMAIL_NOT_BLANK");
            else
                storedUser.setEmail(email);
        }
        );

        return userRepository.save(storedUser);
    }

    //will return both access and refresh tokens
    public Map<String, String> login(String email, String password, HttpServletResponse response) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new  UserServiceException("User is Deactivate","USER_DEACTIVATE"));
        if (!user.isActive()) {
            throw new UserServiceException("User is Deactivate","USER_DEACTIVATE");
        }
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new UserServiceException("Invalid password","INVALID_PASSWORD");
        }
        Map<String, String> tokenMap = new HashMap<>(Map.of(
                "access_token", jwtService.generateAccessToken(user.getId()),
                "refresh_token", jwtService.generateRefreshToken(user.getId())
        ));
        return tokenMap;
    }

    //will only return the access token, as the refresh token is only used to generate a new access token
    public Map<String, String> refreshAccessToken(String refreshToken) {
        Integer userId = jwtService.extractUserId(refreshToken);
        if (!jwtService.validateRefreshToken(refreshToken, userId)) {
            throw new JwtValidationException("Invalid refresh token", "INVALID_REFRESH_TOKEN");
        }
        User user = userRepository.findById(userId).orElseThrow(() -> new UserServiceException("User not found","USER_NOT_FOUND"));
        String accessToken = jwtService.generateAccessToken(user.getId());
        Map<String, String> tokenMap = new HashMap<>();
        tokenMap.put("access_token", accessToken);
        return tokenMap;
    }

    public void deactivateUserById(Integer userId, Integer actionUserId) {
        User actionUser = userRepository.findById(actionUserId).orElseThrow(() -> new UserServiceException("Action User not found","USER_NOT_FOUND"));
        User deactivateUser = userRepository.findById(userId).orElseThrow(() -> new UserServiceException("Target User not found","USER_NOT_FOUND"));
        if (actionUser.getRole() == Role.ADMIN ) {
            if (deactivateUser.isActive()) {
                throw new UserServiceException("User is already deactivated","USER_ALREADY_DEACTIVATED");
            }
            deactivateUser.setActive(false);
            userRepository.save(deactivateUser);
        } else {
            throw new UserServiceException("NonAuthorized Access","ACCESS_DENIED");
        }
    }

    public void activateUserById(Integer userId, Integer actionUserId) {
        User actionUser = userRepository.findById(actionUserId).orElseThrow(() -> new UserServiceException("Action User not found","USER_NOT_FOUND"));
        User activateUser = userRepository.findById(userId).orElseThrow(() -> new UserServiceException("Activate User not found","USER_NOT_FOUND"));
        if (actionUser.getRole() == Role.ADMIN) {
            if (activateUser.isActive()) {
                throw new UserServiceException("User is already activated","USER_ALREADY_ACTIVATED");

            }
            activateUser.setActive(true);
            userRepository.save(activateUser);
        }
        else {
            throw new UserServiceException("NonAuthorized Access","ACCESS_DENIED");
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
