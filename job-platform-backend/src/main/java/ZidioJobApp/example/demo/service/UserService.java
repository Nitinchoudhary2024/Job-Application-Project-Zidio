package ZidioJobApp.example.demo.service;

import ZidioJobApp.example.demo.dto.UserDTO;
import ZidioJobApp.example.demo.model.RecruiterProfile;
import ZidioJobApp.example.demo.model.JobSeekerProfile;
import ZidioJobApp.example.demo.model.User;
import ZidioJobApp.example.demo.repository.RecruiterProfileRepository;
import ZidioJobApp.example.demo.repository.JobSeekerProfileRepository;
import ZidioJobApp.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Autowired
    private RecruiterProfileRepository recruiterProfileRepository;

    @Autowired
    private JobSeekerProfileRepository studentProfileRepository;

    public User registerUser(UserDTO userRequest) {
        Optional<User> existing = userRepository.findByEmail(userRequest.getEmail());
        if (existing.isPresent()) {
            throw new RuntimeException("User already exists with this email");
        }

        User user = new User();

        user.setEmail(userRequest.getEmail());
        user.setPassword(passwordEncoder.encode(userRequest.getPassword()));
        user.setRole(userRequest.getRole());

        User savedUser= userRepository.save(user);

        switch (userRequest.getRole()) {
            case RECRUITER -> {
                RecruiterProfile profile = new RecruiterProfile();
                profile.setUser(savedUser);
                recruiterProfileRepository.save(profile);
                savedUser.setRecruiterProfile(profile);
            }
            case JOBSEEKER -> {
                JobSeekerProfile profile = new JobSeekerProfile();
                profile.setUser(savedUser);
                studentProfileRepository.save(profile);
                savedUser.setStudentProfile(profile);
            }
            default -> {}
        }
        return savedUser;
    }

    public User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
    }

    public User deleteUser(Long userId) {
        User user = getUserById(userId);
        userRepository.delete(user);
        return user;
    }
}
