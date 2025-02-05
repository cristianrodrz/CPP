package tech.zodiac.px_um.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletResponse;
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

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public User getUserById(Integer id) {
        return userRepository.findById(id).orElse(null);
    }

    public User register(UserRegistrationDto user) {
        User userEntity = new User(
                user.getName(),
                user.getEmail(),
                passwordEncoder.encode(user.getPassword()));

        return userRepository.save(userEntity);
    }

    //will return both access and refresh tokens
    public Map<String, String> login(String email, String password, HttpServletResponse response) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }
        Map<String, String> tokenMap = new HashMap<>();
        tokenMap.put("access_token", jwtService.generateAccessToken(user.getId()));
        tokenMap.put("refresh_token", jwtService.generateRefreshToken(user.getId()));
        return tokenMap;
    }

    //will only return the access token, as the refresh token is only used to generate a new access token
    public Map<String, String> refreshAccessToken(String refreshToken) {
        try {
            Integer userId = jwtService.extractUserId(refreshToken);
            if (!jwtService.validateToken(refreshToken, userId)) {
                throw new JwtValidationException("Invalid refresh token", "INVALID_REFRESH_TOKEN");
            }
            ;
            User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
            String accessToken = jwtService.generateAccessToken(user.getId());
            Map<String, String> tokenMap = new HashMap<>();
            tokenMap.put("access_token", accessToken);
            return tokenMap;
        } catch (JwtValidationException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("An error occurred while refreshing the access token", e);
        }
    }
}
