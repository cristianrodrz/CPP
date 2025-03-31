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
import tech.zodiac.px_um.model.TokenType;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.repository.RefreshTokenRepository;
import tech.zodiac.px_um.repository.UserRepository;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class JwtServiceTest {

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private HashingService hashingService;

    @Mock
    private KeyLoader keyLoader;

    @InjectMocks
    private JwtService jwtService;

    private PrivateKey privateKey;

    private final String jwtPattern = "^[A-Za-z0-9-_]+(?:\\.[A-Za-z0-9-_]+){2}$";

    @BeforeEach
    void setUp() throws Exception {

        this.privateKey = mock(PrivateKey.class);

        // Mock the KeyLoader behavior
        KeyLoader keyLoader = mock(KeyLoader.class);
        when(keyLoader.loadPrivateKey()).thenReturn(privateKey);

        jwtService = new JwtService(keyLoader, refreshTokenRepository, userRepository, hashingService);
    }

    @Test
    void testGenerateAccessToken() {
        String mockToken = "mocked.jwt.token";

        User user = new User();
        user.setId(1234);

        // Mock the static Jwts.builder() method using mockStatic
        try (MockedStatic<Jwts> mockedJwts = mockStatic(Jwts.class)) {
            // Create a mock JwtBuilder
            JwtBuilder jwtBuilder = mock(JwtBuilder.class);

            // Mock the static Jwts.builder() to return our mock JwtBuilder
            mockedJwts.when(Jwts::builder).thenReturn(jwtBuilder);

            // Mock the method chain on the JwtBuilder
            when(jwtBuilder.subject(anyString())).thenReturn(jwtBuilder);
            when(jwtBuilder.issuedAt(any(Date.class))).thenReturn(jwtBuilder);
            when(jwtBuilder.expiration(any(Date.class))).thenReturn(jwtBuilder);
            when(jwtBuilder.claim(eq("type"), eq(TokenType.ACCESS.name()))).thenReturn(jwtBuilder);

            // Mock the signWith call
            when(jwtBuilder.signWith(eq(privateKey))).thenReturn(jwtBuilder);
            when(jwtBuilder.compact()).thenReturn(mockToken);

            // Act: Generate access token
            String token = jwtService.generateAccessToken(user.getId());

            // Assert: Check that the token was generated and matches the mock value
            assertNotNull(token);
            assertEquals(mockToken, token);
        }
    }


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

//    @Test
//    void testValidateAccessToken() {
//    }
//
//    @Test
//    void testValidateRefreshToken() {
//    }
//
//    @Test
//    void testExtractUserId() {
//    }
//
//    @Test
//    void testDeleteRefreshToken() {
//    }
//
//    @Test
//    void testDeleteRefreshTokenByUserId() {
//    }

}
