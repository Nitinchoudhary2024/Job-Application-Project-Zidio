package ZidioJobApp.example.demo.controller;

import ZidioJobApp.example.demo.dto.RecruiterProfileRequest;
import ZidioJobApp.example.demo.dto.RecruiterProfileResponse;
import ZidioJobApp.example.demo.model.JobPost;
import ZidioJobApp.example.demo.service.RecruiterProfileService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recruiters")
public class RecruiterController {

    private final RecruiterProfileService recruiterService;


    public RecruiterController(RecruiterProfileService recruiterService) {
        this.recruiterService = recruiterService;
    }

    @PreAuthorize("hasRole('RECRUITER')")
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(Authentication auth) {
        try {
            RecruiterProfileResponse response = recruiterService.getProfile(auth.getName());
            return ResponseEntity.ok(response);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PreAuthorize("hasRole('RECRUITER')")
    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(Authentication auth, @RequestBody RecruiterProfileRequest request) {
        try {
            RecruiterProfileResponse response = recruiterService.updateProfile(auth.getName(), request);
            return ResponseEntity.ok(response);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PreAuthorize("hasRole('RECRUITER')")
    @PostMapping("/jobs")
    public ResponseEntity<?> addJob(Authentication auth, @RequestBody JobPost jobPost) {
        try {
            JobPost saved = recruiterService.addJob(auth.getName(), jobPost);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PreAuthorize("hasRole('RECRUITER')")
    @GetMapping("/jobs")
    public ResponseEntity<List<JobPost>> getAllJobs(Authentication auth) {
        List<JobPost> jobs = recruiterService.getAllJobs(auth.getName());
        return ResponseEntity.ok(jobs);
    }
    @PreAuthorize("hasRole('RECRUITER')")
    @PutMapping("/{jobId}/disable")
    public ResponseEntity<?> disableJob(@PathVariable Long jobId, Authentication auth) {
        try {

            String email = auth.getName();
            recruiterService.disableJob(jobId, email);
            return ResponseEntity.ok("Job disabled successfully");
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }
    }
    @PreAuthorize("hasRole('RECRUITER')")
    @PutMapping("/{jobId}/enable")
    public ResponseEntity<?> enableJob(Authentication auth, @PathVariable Long jobId) {
        try {

            String email = auth.getName();
            recruiterService.enableJob(jobId, email);
            return ResponseEntity.ok("Job enabled successfully");
        } catch (EntityNotFoundException | SecurityException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }




}
