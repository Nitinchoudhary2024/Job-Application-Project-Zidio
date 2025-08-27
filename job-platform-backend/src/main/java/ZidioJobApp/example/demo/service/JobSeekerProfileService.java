package ZidioJobApp.example.demo.service;

import ZidioJobApp.example.demo.dto.JobSeekerProfileRequest;
import ZidioJobApp.example.demo.dto.JobSeekerProfileResponse;
import ZidioJobApp.example.demo.model.JobSeekerProfile;
import ZidioJobApp.example.demo.model.User;
import ZidioJobApp.example.demo.repository.JobSeekerProfileRepository;
import ZidioJobApp.example.demo.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;

@Service
public class JobSeekerProfileService {

    private final JobSeekerProfileRepository profileRepository;
    private final UserRepository userRepository;

    public JobSeekerProfileService(JobSeekerProfileRepository profileRepository, UserRepository userRepository) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    // Ensure JobSeeker profile exists
    public JobSeekerProfile getOrCreateProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        return profileRepository.findByUser_Email(email)
                .orElseGet(() -> {
                    JobSeekerProfile profile = new JobSeekerProfile();
                    profile.setUser(user);
                    profile.setFullName("");
                    profile.setSkills(new ArrayList<>());
                    profile.setResumeLink("");
                    return profileRepository.save(profile);
                });
    }

    // Get profile
    public JobSeekerProfileResponse getProfileByEmail(String email) {
        JobSeekerProfile profile = getOrCreateProfile(email);
        return mapToResponse(profile);
    }


    public JobSeekerProfileResponse updateProfileByEmail(String email, JobSeekerProfileRequest request) {
        JobSeekerProfile profile = getOrCreateProfile(email);

        profile.setFullName(request.getFullName());
        profile.setSkills(request.getSkills());
        profile.setResumeLink(request.getResumeLink());
        profile.setExperience(request.getExperience());
        profile.setCurrentCompany(request.getCurrentCompany());
        profile.setProfileSummary(request.getProfileSummary());

        JobSeekerProfile saved = profileRepository.save(profile);
        return mapToResponse(saved);
    }


    private JobSeekerProfileResponse mapToResponse(JobSeekerProfile profile) {
        JobSeekerProfileResponse response = new JobSeekerProfileResponse();
        response.setId(profile.getJobSeekerId());
        response.setFullName(profile.getFullName());
        response.setSkills(profile.getSkills());
        response.setResumeLink(profile.getResumeLink());
        response.setEmail(profile.getUser().getEmail());
        response.setExperience(profile.getExperience());
        response.setCurrentCompany(profile.getCurrentCompany());
        response.setProfileSummary(profile.getProfileSummary());
        return response;
    }

}
