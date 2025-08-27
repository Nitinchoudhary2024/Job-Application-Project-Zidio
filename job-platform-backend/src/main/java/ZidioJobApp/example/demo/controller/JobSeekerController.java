package ZidioJobApp.example.demo.controller;

import ZidioJobApp.example.demo.dto.JobSeekerProfileRequest;
import ZidioJobApp.example.demo.dto.JobSeekerProfileResponse;
import ZidioJobApp.example.demo.service.JobSeekerProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/jobSeeker")
public class JobSeekerController {

    private final JobSeekerProfileService profileService;

    public JobSeekerController(JobSeekerProfileService profileService) {
        this.profileService = profileService;
    }

    @PreAuthorize("hasRole('JOBSEEKER')")
    @GetMapping("/me")
    public ResponseEntity<JobSeekerProfileResponse> getMyProfile(@AuthenticationPrincipal UserDetails userDetails) {
        JobSeekerProfileResponse profile = profileService.getProfileByEmail(userDetails.getUsername());
        return ResponseEntity.ok(profile);
    }

    @PreAuthorize("hasRole('JOBSEEKER')")
    @PutMapping("/me")
    public ResponseEntity<JobSeekerProfileResponse> updateMyProfile(@AuthenticationPrincipal UserDetails userDetails,
                                                                    @RequestBody JobSeekerProfileRequest request) {
        JobSeekerProfileResponse updatedProfile = profileService.updateProfileByEmail(userDetails.getUsername(), request);
        return ResponseEntity.ok(updatedProfile);
    }
}
