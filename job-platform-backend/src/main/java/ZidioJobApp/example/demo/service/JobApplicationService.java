package ZidioJobApp.example.demo.service;

import ZidioJobApp.example.demo.dto.JobApplicationResponse;
import ZidioJobApp.example.demo.model.*;
import ZidioJobApp.example.demo.repository.*;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobApplicationService {

    private final JobApplicationRepository jobApplicationRepository;
    private final JobSeekerProfileRepository jobSeekerProfileRepository;
    private final JobPostRepository jobPostRepository;
    private final UserRepository userRepository;

    public JobApplicationService(JobApplicationRepository jobApplicationRepository,
                                 JobSeekerProfileRepository jobSeekerProfileRepository,
                                 JobPostRepository jobPostRepository,
                                 UserRepository userRepository) {
        this.jobApplicationRepository = jobApplicationRepository;
        this.jobSeekerProfileRepository = jobSeekerProfileRepository;
        this.jobPostRepository = jobPostRepository;
        this.userRepository = userRepository;
    }


    public JobApplication applyToJob(String email, Long jobPostId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("User not found with email: " + email));

        JobSeekerProfile jobSeeker = jobSeekerProfileRepository.findById(user.getUserId())
                .orElseThrow(() -> new EntityNotFoundException("JobSeeker profile not found for user: " + email));

        JobPost jobPost = jobPostRepository.findById(jobPostId)
                .orElseThrow(() -> new EntityNotFoundException("JobPost not found with id: " + jobPostId));

        if (!jobPost.isActive()) {
            throw new IllegalStateException("This job post has been deactivated and cannot be applied to.");
        }
        if (jobPost.getStatus() == JobStatus.DISABLED) {
            throw new IllegalStateException(" Job has been closed");
        }
        if (jobApplicationRepository.existsByJobSeekerProfileAndJobPost(jobSeeker, jobPost)) {
            throw new IllegalStateException("You have already applied to this job.");
        }




        JobApplication application = new JobApplication();
        application.setJobSeekerProfile(jobSeeker);
        application.setJobPost(jobPost);
        application.setStatus(JobApplicationStatus.PENDING);
        application.setJobAppliedDate(LocalDateTime.now());

        return jobApplicationRepository.save(application);
    }

    public JobApplicationResponse getApplicantProfile(Long applicationId, String recruiterEmail)
            throws EntityNotFoundException, IllegalAccessException {

        JobApplication application = jobApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("Application not found with id: " + applicationId));

        // Check if recruiter owns the job
        if (!application.getJobPost().getRecruiter().getUser().getEmail().equals(recruiterEmail)) {
            throw new IllegalAccessException("You are not authorized to view this applicant");
        }

        JobSeekerProfile profile = application.getJobSeekerProfile();

        JobApplicationResponse dto = new JobApplicationResponse();
        dto.setApplicationId(application.getJobApplicationId());
        dto.setJobSeekerName(profile.getFullName());
        dto.setJobSeekerEmail(profile.getUser().getEmail());
        dto.setStatus(application.getStatus().name());
        dto.setResume(profile.getResumeLink());
        dto.setExperience(profile.getExperience());
        dto.setCurrentCompany(profile.getCurrentCompany());
        dto.setProfileSummary(profile.getProfileSummary());
        dto.setTechStack((profile.getSkills()));
        dto.setAppliedAt(application.getJobAppliedDate());

        return dto;
    }




    public List<JobApplicationResponse> getApplicationsByEmail(String email) {
        JobSeekerProfile profile = jobSeekerProfileRepository.findByUserEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("JobSeeker profile not found"));

        List<JobApplication> applications = jobApplicationRepository.findByJobSeekerProfile(profile);

        return applications.stream().map(app -> {
            JobApplicationResponse dto = new JobApplicationResponse();
            dto.setApplicationId(app.getJobApplicationId());
            dto.setJobSeekerName(app.getJobSeekerProfile().getFullName());
            dto.setJobSeekerEmail(app.getJobSeekerProfile().getUser().getEmail());
            dto.setStatus(app.getStatus().name());
            dto.setJobId(app.getJobPost().getJobId());
            dto.setJobTitle(app.getJobPost().getJobTitle());
            dto.setResume(app.getJobSeekerProfile().getResumeLink());
            dto.setAppliedAt(app.getJobAppliedDate()); // date-time when applied
            dto.setExperience(app.getJobSeekerProfile().getExperience());
            dto.setCurrentCompany(app.getJobSeekerProfile().getCurrentCompany());
            dto.setProfileSummary(app.getJobSeekerProfile().getProfileSummary());
            return dto;
        }).collect(Collectors.toList());
    }



    public void deleteJobApplication(Long jobApplicationId) {
        JobApplication application = jobApplicationRepository.findById(jobApplicationId)
                .orElseThrow(() -> new EntityNotFoundException("Application not found with id: " + jobApplicationId));
        jobApplicationRepository.delete(application);
    }




    public List<JobApplicationResponse> getApplicationsForJob(Long jobPostId) {
        JobPost jobPost = jobPostRepository.findById(jobPostId)
                .orElseThrow(() -> new EntityNotFoundException("JobPost not found with id: " + jobPostId));

        List<JobApplication> applications = jobApplicationRepository.findByJobPost(jobPost);

        return applications.stream().map(app -> {
            JobApplicationResponse dto = new JobApplicationResponse();
            dto.setApplicationId(app.getJobApplicationId());
            dto.setJobSeekerName(app.getJobSeekerProfile().getFullName());
            dto.setJobSeekerEmail(app.getJobSeekerProfile().getUser().getEmail());
            dto.setStatus(app.getStatus().name());
            dto.setJobId(jobPost.getJobId());
            dto.setJobTitle(jobPost.getJobTitle());

            dto.setResume(app.getJobSeekerProfile().getResumeLink());
            dto.setExperience(app.getJobSeekerProfile().getExperience());
            dto.setCurrentCompany(app.getJobSeekerProfile().getCurrentCompany());
            dto.setProfileSummary(app.getJobSeekerProfile().getProfileSummary());
            dto.setAppliedAt(app.getJobAppliedDate());
            return dto;
        }).collect(Collectors.toList());
    }



    public JobApplication updateJobStatus(Long jobApplicationId, JobApplicationStatus status) {
        JobApplication application = jobApplicationRepository.findById(jobApplicationId)
                .orElseThrow(() -> new EntityNotFoundException("Application not found with id: " + jobApplicationId));

        application.setStatus(status);
        return jobApplicationRepository.save(application);
    }

}
