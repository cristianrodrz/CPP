package tech.zodiac.px_um.service;

import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.repository.RefreshTokenRepository;
import tech.zodiac.px_um.repository.UserRepository;

import java.security.PrivateKey;
import java.security.PublicKey;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class JwtServiceTest {

    @InjectMocks
    private JwtService jwtService;

    @Mock
    private KeyLoader keyLoader;

    @Mock
    private PrivateKey privateKey;

    private User testUser;

    private final String jwtPattern = "^[A-Za-z0-9-_]+(?:\\.[A-Za-z0-9-_]+){2}$";


    @BeforeEach
    void setUp() {
        testUser = new User("Test Test", "test@test.com", "testtest");
        testUser.setId(1);
    }

//    @Test
//    void testGenerateAccessToken() {
//        String mockToken = "mocked.jwt.token";
//
//        // Arrange: Initialize mock private key and keyLoader
//        PrivateKey privateKey = mock(PrivateKey.class);  // Ensure privateKey is mocked or set as required
//        when(keyLoader.loadPrivateKey()).thenReturn(privateKey);
//
//        // Mock the static Jwts.builder() method using mockStatic
//        try (MockedStatic<Jwts> mockedJwts = mockStatic(Jwts.class)) {
//            // Create a mock JwtBuilder
//            JwtBuilder jwtBuilder = mock(JwtBuilder.class);
//
//            // Mock the static Jwts.builder() to return our mock JwtBuilder
//            mockedJwts.when(Jwts::builder).thenReturn(jwtBuilder);
//
//            // Mock the method chain on the JwtBuilder
//            when(jwtBuilder.subject(anyString())).thenReturn(jwtBuilder);
//            when(jwtBuilder.issuedAt(any(Date.class))).thenReturn(jwtBuilder);
//            when(jwtBuilder.expiration(any(Date.class))).thenReturn(jwtBuilder);
//            when(jwtBuilder.claim(eq("type"), eq("ACCESS"))).thenReturn(jwtBuilder);
//            when(jwtBuilder.signWith(eq(privateKey))).thenReturn(jwtBuilder);  // Ensure proper argument is passed here
//            when(jwtBuilder.compact()).thenReturn(mockToken);
//
//            // Act: Generate access token
//            String token = jwtService.generateAccessToken(testUser.getId());
//
//            // Assert: Check that the token was generated and matches the mock value
//            assertNotNull(token);
//            assertTrue(token.matches(jwtPattern));
//        }  // The static mock is automatically closed at the end of the try block
//    }
//
//    @Test
//    void testGenerateRefreshToken() {
//        when(keyLoader.loadPrivateKey()).thenReturn(mock(PrivateKey.class));
//        when(keyLoader.loadPublicKey()).thenReturn(mock(PublicKey.class));
//
//        String token = jwtService.generateRefreshToken(testUser.getId());
//
//        assertNotNull(token);
//        assertTrue(token.matches(jwtPattern));
//    }

    @Test
    void testValidateAccessToken() {
    }

    @Test
    void testValidateRefreshToken() {
    }

    @Test
    void testExtractUserId() {
    }

    @Test
    void testDeleteRefreshToken() {
    }

    @Test
    void testDeleteRefreshTokenByUserId() {
    }

}
