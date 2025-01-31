package tech.zodiac.px_um.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import tech.zodiac.px_um.dto.UserRegistrationDto;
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

    public User register(UserRegistrationDto user) {
        User userEntity = new User(
                user.getName(),
                user.getEmail(),
                passwordEncoder.encode(user.getPassword())
        );

        return userRepository.save(userEntity);
    }

    public List<String>login(String email, String password){
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        if (!passwordEncoder.matches(passwordEncoder.encode(password), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }
        return List.of(jwtService.generateAccessToken(user.getEmail()), jwtService.generateRefreshToken(user.getEmail()));
    }

}
