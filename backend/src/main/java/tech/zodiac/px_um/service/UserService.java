package tech.zodiac.px_um.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.server.ResponseStatusException;
import tech.zodiac.px_um.dto.UpdateUserDto;
import tech.zodiac.px_um.dto.UserRegistrationDto;
import tech.zodiac.px_um.exception.JwtValidationException;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private JwtService jwtService;

    public User register(UserRegistrationDto user) {
        User userEntity = new User(
                user.getName(),
                user.getEmail(),
                passwordEncoder.encode(user.getPassword()));

        return userRepository.save(userEntity);
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public User getUserById(Integer userId) {
        return userRepository.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    public User updateUser(UpdateUserDto user, Integer userId) {
        User storedUser = userRepository.findById(user.getId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (!storedUser.getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Update Other User detail is forbidden");
        }
        storedUser.setName(user.getName());
        storedUser.setEmail(user.getEmail());
        storedUser.setPassword(passwordEncoder.encode(user.getPassword()));
        userRepository.save(storedUser);
        return storedUser;
    }

    //will return both access and refresh tokens
    public Map<String, String> login(String email, String password, HttpServletResponse response) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User is Deactivate");
        }
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password");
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
        if (!jwtService.validateToken(refreshToken, userId)) {
            throw new JwtValidationException("Invalid refresh token", "INVALID_REFRESH_TOKEN");
        }
        ;
        User user = userRepository.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        String accessToken = jwtService.generateAccessToken(user.getId());
        Map<String, String> tokenMap = new HashMap<>();
        tokenMap.put("access_token", accessToken);
        return tokenMap;
    }

    public void deactivateUser(Integer userId, Integer ActionUserId) {
        User actionUser = userRepository.findById(ActionUserId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Action User not found"));
        User deactivateUser = userRepository.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Target User not found"));
        if (actionUser.getRole() == User.Role.ADMIN ) {
            if (deactivateUser.isActive()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User is already deactivated");
            }
            deactivateUser.setActive(false);
            userRepository.save(deactivateUser);
        } else {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "NonAuthorized Access");
        }
    }

    public void activateUser(Integer userId, Integer ActionUserId) {
        User actionUser = userRepository.findById(ActionUserId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Action User not found"));
        User activateUser = userRepository.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Target User not found"));
        if (actionUser.getRole() == User.Role.ADMIN) {
            if (activateUser.isActive()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User is already activated");

            }
            activateUser.setActive(true);
            userRepository.save(activateUser);
        }
        else {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "NonAuthorized Access");
        }
    }

    public void logout(String refreshToken) {
        jwtService.deleteRefreshToken(refreshToken);
    }

}
