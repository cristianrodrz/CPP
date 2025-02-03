package tech.zodiac.px_um.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tech.zodiac.px_um.exception.JwtValidationException;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {

//    private final long ACCESS_TOKEN_EXPIRATION_TIME = 1000 * 60 * 60 * 12; // 12 hours
//    private final long REFRESH_TOKEN_EXPIRATION_TIME = 1000 * 60 * 60 * 24 * 7; // 7 days

    // Testing
    private final long ACCESS_TOKEN_EXPIRATION_TIME = 1000 * 40;
    private final long REFRESH_TOKEN_EXPIRATION_TIME = 1000 * 60 * 3;

    private final String PUBLIC_KEY_PATH;
    private final String PRIVATE_KEY_PATH;

    private PublicKey publicKey;
    private PrivateKey privateKey;

    public JwtService(@Value("${jwt.public-key-path}") String publicKeyPath, @Value("${jwt.private-key-path}") String privateKeyPath) {
        PUBLIC_KEY_PATH = publicKeyPath;
        PRIVATE_KEY_PATH = privateKeyPath;
        privateKey = loadPrivateKey();
        publicKey = loadPublicKey();
    }

    public String generateAccessToken(String email) {
        return generateTokenWithExpirationTime(email, ACCESS_TOKEN_EXPIRATION_TIME);
    }

    public String generateRefreshToken(String email) {
        return generateTokenWithExpirationTime(email, REFRESH_TOKEN_EXPIRATION_TIME);
    }

    public String generateTokenWithExpirationTime(String email, long expirationTime) {
        return Jwts.builder()
                .subject(email)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationTime))
                .signWith(privateKey)
                .compact();
    }

    public boolean isTokenExpired(String token) {
        try {
            Date expiration = getClaimsFromToken(token).getExpiration();
            return expiration.before(new Date());
        } catch (ExpiredJwtException e) {
            return true;
        }
    }

    public boolean validateToken(String token, String email) {
        try {
            String extractedEmail = extractEmail(token);
            if (!extractedEmail.equals(email)) {
                throw new JwtValidationException("Email mismatch in token", "EMAIL_MISMATCH");
            }
            return !isTokenExpired(token);
        } catch (JwtException e) {
            throw new JwtValidationException("Invalid JWT token", "INVALID");
        }
    }

    public String extractEmail(String token) {
        return getClaimsFromToken(token).getSubject();
    }

    private Claims getClaimsFromToken(String token) {
        return Jwts.parser()
                .verifyWith(publicKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private PrivateKey loadPrivateKey() {

        try {
            String key = Files.readString(Paths.get(PRIVATE_KEY_PATH))
                    .replace("-----BEGIN PRIVATE KEY-----", "")
                    .replace("-----END PRIVATE KEY-----", "")
                    .replaceAll("\\s", "");
            ;

            byte[] keyBytes = Base64.getDecoder().decode(key);

            PKCS8EncodedKeySpec spec = new PKCS8EncodedKeySpec(keyBytes);
            KeyFactory keyFactory = KeyFactory.getInstance("RSA");
            return keyFactory.generatePrivate(spec);

        } catch (Exception e) {
            throw new RuntimeException("Could not load private key", e);
        }
    }

    private PublicKey loadPublicKey() {
        try {
            String key = Files.readString(Paths.get(PUBLIC_KEY_PATH))
                    .replace("-----BEGIN PUBLIC KEY-----", "")
                    .replace("-----END PUBLIC KEY-----", "")
                    .replaceAll("\\s", "");
            ;

            byte[] keyBytes = Base64.getDecoder().decode(key);
            X509EncodedKeySpec spec = new X509EncodedKeySpec(keyBytes);
            KeyFactory keyFactory = KeyFactory.getInstance("RSA");
            return keyFactory.generatePublic(spec);
        } catch (Exception e) {
            throw new RuntimeException("Could not load public key", e);
        }
    }
}
