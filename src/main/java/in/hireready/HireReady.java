package in.hireready;

import java.util.*;
import java.time.Instant;
import java.nio.charset.StandardCharsets;
import javax.crypto.spec.SecretKeySpec;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;
import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.core.JsonProcessingException;

@SpringBootApplication
@RestController
public class HireReady {
    public static void main(String[] args) { SpringApplication.run(HireReady.class, args); }

    private final JdbcTemplate db;
    private final ObjectMapper mapper;
    private final SecretKey key;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder(11);

    HireReady(JdbcTemplate db, ObjectMapper mapper) throws Exception {
        this.db = db;
        this.mapper = mapper;
        var secret = System.getenv("JWT_SECRET");
        if (secret == null || secret.isBlank()) {
            var generator = KeyGenerator.getInstance("HmacSHA256");
            generator.init(256);
            key = generator.generateKey();
        } else {
            var bytes = secret.getBytes(StandardCharsets.UTF_8);
            if (bytes.length < 32) throw new IllegalArgumentException("JWT_SECRET needs 32+ bytes");
            key = new SecretKeySpec(bytes, "HmacSHA256");
        }
    }

    @Bean SecurityFilterChain security(HttpSecurity http) throws Exception {
        var decoder = NimbusJwtDecoder.withSecretKey(key).build();
        // All private endpoints require an explicit Bearer header. No auth cookies.
        return http.csrf(c -> c.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a.requestMatchers("/api/login","/api/register","/api/config").permitAll()
                .requestMatchers("/api/**").authenticated().anyRequest().permitAll())
            .oauth2ResourceServer(o -> o.jwt(j -> j.decoder(decoder))).build();
    }

    record Credentials(String email, String password) {}
    @PostMapping({"/api/register","/api/login"})
    Map<String,String> account(@RequestBody Credentials c, jakarta.servlet.http.HttpServletRequest request) {
        String email = Objects.toString(c.email(),"").trim().toLowerCase(Locale.ROOT);
        if (!email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+") || email.length()>180 || c.password()==null ||
            c.password().length()<8 || c.password().getBytes(StandardCharsets.UTF_8).length>72)
            throw new ResponseStatusException(BAD_REQUEST);
        if (request.getServletPath().endsWith("/register")) {
            try { db.update("INSERT INTO members VALUES (?,?)", email, passwords.encode(c.password())); }
            catch (DuplicateKeyException ex) { throw new ResponseStatusException(CONFLICT); }
        } else {
            var hashes = db.queryForList("SELECT digest FROM members WHERE email=?",String.class,email);
            if (hashes.isEmpty() || !passwords.matches(c.password(),hashes.getFirst()))
                throw new ResponseStatusException(UNAUTHORIZED);
        }
        var now = Instant.now();
        var claims = JwtClaimsSet.builder().subject(email).issuedAt(now).expiresAt(now.plusSeconds(28800)).build();
        var encoder = new NimbusJwtEncoder(new ImmutableSecret<>(key));
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        return Map.of("email",email,"token",encoder.encode(JwtEncoderParameters.from(header,claims)).getTokenValue());
    }

    @PostMapping("/api/history")
    void save(@AuthenticationPrincipal Jwt user,@RequestBody JsonNode item) throws Exception {
        var json = mapper.writeValueAsString(item);
        if (!item.isObject() || !item.path("title").isTextual() || !item.path("details").isArray()
            || !item.path("date").isNumber() || json.getBytes(StandardCharsets.UTF_8).length>60000)
            throw new ResponseStatusException(BAD_REQUEST);
        db.update("INSERT INTO attempts(owner,payload) VALUES (?,?)",user.getSubject(),json);
    }

    @GetMapping("/api/history")
    List<JsonNode> history(@AuthenticationPrincipal Jwt user) {
        return db.queryForList("SELECT payload FROM attempts WHERE owner=? ORDER BY id DESC LIMIT 100",
            String.class,user.getSubject()).stream().map(s -> {
                try { return mapper.readTree(s); }
                catch (JsonProcessingException ex) { throw new IllegalStateException(ex); }
            }).toList();
    }

    @DeleteMapping("/api/history")
    void clear(@AuthenticationPrincipal Jwt user) {
        db.update("DELETE FROM attempts WHERE owner=?",user.getSubject());
    }
}
