package ZidioJobApp.example.demo.service;

import ZidioJobApp.example.demo.model.JobApplication;
import ZidioJobApp.example.demo.model.JobPost;
import ZidioJobApp.example.demo.model.User;
import ZidioJobApp.example.demo.repository.JobApplicationRepository;
import ZidioJobApp.example.demo.repository.JobPostRepository;
import ZidioJobApp.example.demo.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final JobPostRepository jobPostRepository;
    private final JobApplicationRepository jobApplicationRepository;

    public AdminService(UserRepository userRepository,
                        JobPostRepository jobPostRepository,
                        JobApplicationRepository jobApplicationRepository) {
        this.userRepository = userRepository;
        this.jobPostRepository = jobPostRepository;
        this.jobApplicationRepository = jobApplicationRepository;
    }

    // ----- Users -----
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public void deactivateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        user.setActive(false);
        userRepository.save(user);
    }


    public List<JobPost> getAllJobPosts() {
        return jobPostRepository.findAll();
    }

    public JobPost toggleJobPostActive(Long jobId) {
        JobPost job = jobPostRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setActive(!job.isActive());
        return jobPostRepository.save(job);
    }

    public List<User> getUsersWithFilter(String role, String email) {
        return userRepository.findAll().stream()
                .filter(u -> (role == null || u.getRole().name().equalsIgnoreCase(role)))
                .filter(u -> (email == null || u.getEmail().contains(email)))
                .collect(Collectors.toList());
    }
    public User toggleUserActive(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        user.setActive(!user.isActive());
        return userRepository.save(user);
    }

    public List<JobPost> getJobPostsWithFilter(String type, String location) {
        return jobPostRepository.findAll().stream()
                .filter(j -> (type == null || j.getJobType().name().equalsIgnoreCase(type)))
                .filter(j -> (location == null || j.getJobLocation().toLowerCase().contains(location.toLowerCase())))
                .collect(Collectors.toList());
    }

    }


