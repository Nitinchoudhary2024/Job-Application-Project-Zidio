package ZidioJobApp.example.demo.controller;

import ZidioJobApp.example.demo.dto.JobApplicationResponse;
import ZidioJobApp.example.demo.model.JobApplication;
import ZidioJobApp.example.demo.model.JobApplicationStatus;
import ZidioJobApp.example.demo.service.JobApplicationService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class JobApplicationController {

    @Autowired
    private JobApplicationService jobApplicationService;

    @PreAuthorize("hasRole('JOBSEEKER')")
    @PostMapping("/apply")
    public ResponseEntity<?> applyToJob(@RequestParam Long jobPostId,
                                        Authentication authentication) {
        try {
            String email = authentication.getName();
            JobApplication application = jobApplicationService.applyToJob(email, jobPostId);


            JobApplicationResponse dto = new JobApplicationResponse();
            dto.setApplicationId(application.getJobApplicationId());
            dto.setJobSeekerName(application.getJobSeekerProfile().getFullName());
            dto.setJobSeekerEmail(application.getJobSeekerProfile().getUser().getEmail());
            dto.setStatus(application.getStatus().name());
            dto.setJobId(application.getJobPost().getJobId());
            dto.setJobTitle(application.getJobPost().getJobTitle());
            dto.setResume(application.getJobSeekerProfile().getResumeLink());
            dto.setAppliedAt(application.getJobAppliedDate());
            dto.setExperience(application.getJobSeekerProfile().getExperience());
            dto.setCurrentCompany(application.getJobSeekerProfile().getCurrentCompany());
            dto.setProfileSummary(application.getJobSeekerProfile().getProfileSummary());

            return ResponseEntity.ok(dto);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @PreAuthorize("hasRole('RECRUITER')")
    @GetMapping("/applicant/{applicationId}/profile")
    public ResponseEntity<?> viewApplicantProfile(@PathVariable Long applicationId, Authentication authentication) {
        try {
            String recruiterEmail = authentication.getName();
            JobApplicationResponse dto = jobApplicationService.getApplicantProfile(applicationId, recruiterEmail);
            return ResponseEntity.ok(dto);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        } catch (IllegalAccessException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        }
    }





    @PreAuthorize("hasRole('JOBSEEKER')")
    @GetMapping("/myapplications")
    public ResponseEntity<List<JobApplicationResponse>> viewMyApplications(Authentication authentication) {
        String email = authentication.getName();
        List<JobApplicationResponse> applications = jobApplicationService.getApplicationsByEmail(email);
        return ResponseEntity.ok(applications);
    }




    @PreAuthorize("hasRole('JOBSEEKER')")
    @DeleteMapping("/{jobApplicationId}/withdraw")
    public ResponseEntity<?> withdrawApplication(@PathVariable Long jobApplicationId) {
        try {
            jobApplicationService.deleteJobApplication(jobApplicationId);
            return ResponseEntity.ok("Application withdrawn successfully");
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }

    @PreAuthorize("hasRole('RECRUITER')")
    @GetMapping("/job/{jobPostId}/applications")
    public ResponseEntity<List<JobApplicationResponse>> getApplicationsForJob(@PathVariable Long jobPostId) {
        return ResponseEntity.ok(jobApplicationService.getApplicationsForJob(jobPostId));
    }



    @PreAuthorize("hasRole('RECRUITER')")
    @PutMapping("/{jobApplicationId}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long jobApplicationId, @RequestParam JobApplicationStatus status) {
        try {
            return ResponseEntity.ok(jobApplicationService.updateJobStatus(jobApplicationId, status));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }
}
