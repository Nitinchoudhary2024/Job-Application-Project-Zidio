package ZidioJobApp.example.demo;

import ZidioJobApp.example.demo.model.Role;
import ZidioJobApp.example.demo.model.User;
import ZidioJobApp.example.demo.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminDataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (userRepository.findByRole(Role.ADMIN).isEmpty()) {
            User admin = new User();
            admin.setEmail("admin@example.com");


            String adminPassword = System.getenv("ADMIN_PASSWORD");


            if (adminPassword == null || adminPassword.isBlank()) {
                adminPassword = "changeMe123";
            }

            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);

            userRepository.save(admin);

        }
    }
}
