package ZidioJobApp.example.demo.controller;

import ZidioJobApp.example.demo.model.JobPost;
import ZidioJobApp.example.demo.service.JobPostService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobPostController {

    @Autowired
    private JobPostService jobPostService;


    @PreAuthorize("hasRole('JOBSEEKER') ")
    @GetMapping("/all")
    public ResponseEntity<List<JobPost>> getAllJobs() {
        return ResponseEntity.ok(jobPostService.getAllJobs());
    }

    @PreAuthorize("hasRole('JOBSEEKER')")
    @GetMapping("/search")
    public ResponseEntity<List<JobPost>> searchJobs(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String location) {
        return ResponseEntity.ok(jobPostService.searchJobs(title, location));
    }





    @PreAuthorize("hasRole('RECRUITER')")
    @PutMapping("/{jobId}/update")
    public ResponseEntity<?> updateJob(@PathVariable Long jobId, @RequestBody JobPost jobPost, @RequestParam String email) {
        try {
            return ResponseEntity.ok(jobPostService.updateJob(email, jobId, jobPost));
        } catch (EntityNotFoundException | SecurityException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }


}
