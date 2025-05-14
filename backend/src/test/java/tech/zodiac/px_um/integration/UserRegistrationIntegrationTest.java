package tech.zodiac.px_um.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.repository.UserActionLogRepository;
import tech.zodiac.px_um.repository.UserRepository;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class UserRegistrationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserActionLogRepository userActionLogRepository;

    @BeforeEach
    public void setUp() {
        // Clear logs and users to avoid foreign key issues
        userActionLogRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    public void registerUser_shouldReturn201Created() throws Exception {
        String requestBody = """
            {
                "name": "John Doe",
                "email": "john.doe@example.com",
                "password": "securePassword123"
            }
        """;

        mockMvc.perform(post("/users/registration")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.email").value("john.doe@example.com"))
                .andExpect(jsonPath("$.name").value("John Doe"))
                .andExpect(jsonPath("$.role").value("USER"))
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    public void registerUser_shouldReturn400ForDuplicateEmail() throws Exception {
        // Seed an existing user
        User existing = new User("John Doe", "john.doe@example.com", "hashedPassword");
        userRepository.save(existing);

        String requestBody = """
            {
                "name": "Another User",
                "email": "john.doe@example.com",
                "password": "securePassword123"
            }
        """;

        mockMvc.perform(post("/users/registration")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(Matchers.containsString("already exists")));
    }

    @Test
    public void registerUser_shouldReturn400ForInvalidInput() throws Exception {
        String requestBody = """
            {
                "name": "",
                "email": "invalid-email",
                "password": "123"
            }
        """;

        mockMvc.perform(post("/users/registration")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", Matchers.containsString("name - Name is required.")))
                .andExpect(jsonPath("$.message", Matchers.containsString("email - Invalid email format.")))
                .andExpect(jsonPath("$.message", Matchers.containsString("password - Password must have at least 8 characters")));
    }
}