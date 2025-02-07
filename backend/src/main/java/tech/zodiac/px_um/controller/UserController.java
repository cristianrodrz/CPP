package tech.zodiac.px_um.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import tech.zodiac.px_um.dto.UpdateUserDto;
import tech.zodiac.px_um.dto.UserIdDto;
import tech.zodiac.px_um.dto.UserLoginDto;
import tech.zodiac.px_um.dto.UserRegistrationDto;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.service.UserService;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<List<User>> getUsers() {
        return ResponseEntity.ok(userService.findAll());
    }

    @PostMapping("/getUserById")
    public ResponseEntity<User> getUserById(@Valid @RequestBody UserIdDto userID) {
        return ResponseEntity.ok(userService.getUserById(userID.getId()));
    }

    @PostMapping("/update")
    public ResponseEntity<User> updateUser(@Valid @RequestBody UpdateUserDto user, Authentication authentication) {
        User updatedUser = userService.updateUser(user, Integer.decode(authentication.getName()));
        return ResponseEntity.ok(updatedUser);

    };

    @PostMapping("/registration")
    public ResponseEntity<User> createUser(@Valid @RequestBody UserRegistrationDto user) {
            User newUser = userService.register(user);
            return ResponseEntity.status(HttpStatus.CREATED).body(newUser);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@Valid @RequestBody UserLoginDto user, HttpServletResponse response) {
            Map<String, String> tokenList = userService.login(user.getEmail(), user.getPassword(), response);
            return ResponseEntity.ok(tokenList);
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, String>> refreshAccessToken(HttpServletRequest request) {
        String refreshToken = request.getHeader("Authorization").replace("Bearer ", "");
        if (refreshToken.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Refresh token is required");
        }
            Map<String, String> tokensList = userService.refreshAccessToken(refreshToken);
            return ResponseEntity.ok(tokensList);
    }

    //Able to enter with access token.
    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpServletRequest request, UsernamePasswordAuthenticationToken authentication) {
        userService.logout(request.getHeader("Authorization").replace("Bearer ", ""));
        return ResponseEntity.ok("Logged out successfully");
    }

}
