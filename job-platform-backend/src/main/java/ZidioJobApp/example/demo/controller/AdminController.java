package ZidioJobApp.example.demo.controller;

import ZidioJobApp.example.demo.model.JobApplication;
import ZidioJobApp.example.demo.model.JobPost;
import ZidioJobApp.example.demo.model.User;
import ZidioJobApp.example.demo.repository.UserRepository;
import ZidioJobApp.example.demo.service.AdminService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final UserRepository userRepository;

    public AdminController(AdminService adminService , UserRepository userRepository) {
        this.adminService = adminService;
        this.userRepository=userRepository;
    }


    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }
    @PutMapping("/users/{userId}/toggle")
    public ResponseEntity<User> toggleUserActive(@PathVariable Long userId) {
        User user = adminService.toggleUserActive(userId);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/users/{userId}/deactivate")
    public void deactivateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        user.setActive(false);

        userRepository.save(user);
    }


    @GetMapping("/jobposts")
    public ResponseEntity<List<JobPost>> getAllJobPosts() {
        return ResponseEntity.ok(adminService.getAllJobPosts());
    }

    @PutMapping("/jobposts/{jobId}/toggle")
    public ResponseEntity<JobPost> toggleJobPost(@PathVariable Long jobId) {
        JobPost jobPost = adminService.toggleJobPostActive(jobId);
        return ResponseEntity.ok(jobPost);
    }


    @GetMapping("/users/search/role")
    public ResponseEntity<List<User>> getAllUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String email
    ) {
        return ResponseEntity.ok(adminService.getUsersWithFilter(role, email));
    }

    @GetMapping("/jobposts/search/loc")
    public ResponseEntity<List<JobPost>> getAllJobPosts(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String location
    ) {
        return ResponseEntity.ok(adminService.getJobPostsWithFilter(type, location));
    }

}
