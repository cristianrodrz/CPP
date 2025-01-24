package tech.zodiac.px_um.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tech.zodiac.px_um.dto.UserRegistrationDto;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping
    public List<User> getUsers() {
        return userService.findAll();
    }

    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody UserRegistrationDto user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(null);
    }
}
