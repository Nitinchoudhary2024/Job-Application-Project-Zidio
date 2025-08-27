package ZidioJobApp.example.demo.controller;

import ZidioJobApp.example.demo.dto.JwtResponse;
import ZidioJobApp.example.demo.dto.LoginRequest;
import ZidioJobApp.example.demo.model.Role;
import ZidioJobApp.example.demo.model.User;
import ZidioJobApp.example.demo.repository.UserRepository;
import ZidioJobApp.example.demo.security.JwtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User userRequest) {
        if (userRepository.findByEmail(userRequest.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already in use!");
        }

        if (userRequest.getRole() != null && userRequest.getRole() == Role.ADMIN) {
            return ResponseEntity.badRequest().body("Cannot register as ADMIN!");
        }

        if (userRequest.getRole() == null) userRequest.setRole(Role.JOBSEEKER);

        userRequest.setPassword(passwordEncoder.encode(userRequest.getPassword()));
        var savedUser = userRepository.save(userRequest);

        return ResponseEntity.ok("User registered successfully with role: " + savedUser.getRole());
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getEmail(),
                            loginRequest.getPassword()
                    )
            );

            var user = userRepository.findByEmail(loginRequest.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (!user.isActive()) {
                return ResponseEntity.status(403).body("Your account has been deactivated. Please contact admin.");
            }

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String token = jwtService.generateToken(authentication);

            return ResponseEntity.ok(new JwtResponse(token, user.getRole()));

        } catch (Exception ex) {
            return ResponseEntity.status(401).body("Invalid email or password");
        }
    }

}
