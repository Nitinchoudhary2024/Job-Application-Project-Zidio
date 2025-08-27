package ZidioJobApp.example.demo.service;

import ZidioJobApp.example.demo.dto.RecruiterProfileRequest;
import ZidioJobApp.example.demo.dto.RecruiterProfileResponse;
import ZidioJobApp.example.demo.model.JobPost;
import ZidioJobApp.example.demo.model.JobStatus;
import ZidioJobApp.example.demo.model.RecruiterProfile;
import ZidioJobApp.example.demo.model.User;
import ZidioJobApp.example.demo.repository.JobPostRepository;
import ZidioJobApp.example.demo.repository.RecruiterProfileRepository;
import ZidioJobApp.example.demo.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RecruiterProfileService {

    private final RecruiterProfileRepository recruiterProfileRepository;
    private final JobPostRepository jobPostRepository;
    private final UserRepository userRepository;

    public RecruiterProfileService(RecruiterProfileRepository recruiterProfileRepository,
                                   JobPostRepository jobPostRepository,
                                   UserRepository userRepository) {
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.jobPostRepository = jobPostRepository;
        this.userRepository = userRepository;
    }


    public RecruiterProfile getOrCreateProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        return recruiterProfileRepository.findByUser_Email(email)
                .orElseGet(() -> {
                    RecruiterProfile profile = new RecruiterProfile();
                    profile.setUser(user);
                    profile.setCompanyName("Default Company");
                    profile.setDesignation("Default Designation");
                    profile.setIndustry("");
                    profile.setProfileSummary("");
                    profile.setCompanySize(0);
                    return recruiterProfileRepository.save(profile);
                });
    }

    public RecruiterProfileResponse getProfile(String email) {
        RecruiterProfile recruiter = getOrCreateProfile(email);
        return mapToResponse(recruiter);
    }

    public RecruiterProfileResponse updateProfile(String email, RecruiterProfileRequest request) {
        RecruiterProfile recruiter = getOrCreateProfile(email);

        recruiter.setCompanyName(request.getCompanyName());
        recruiter.setDesignation(request.getDesignation());
        recruiter.setIndustry(request.getIndustry());
        recruiter.setProfileSummary(request.getProfileSummary());
        recruiter.setCompanySize(request.getCompanySize());
        RecruiterProfile saved = recruiterProfileRepository.save(recruiter);

        return mapToResponse(saved);
    }

    public JobPost addJob(String email, JobPost jobPost) {
        RecruiterProfile recruiter = getOrCreateProfile(email);

        jobPost.setRecruiter(recruiter);
        jobPost.setPostedDate(LocalDateTime.now());
        jobPost.setStatus(JobStatus.ACTIVE);



        return jobPostRepository.save(jobPost);
    }

    public List<JobPost> getAllJobs(String email) {
        RecruiterProfile recruiter = getOrCreateProfile(email);
        return jobPostRepository.findByRecruiterRecruiterId(recruiter.getRecruiterId());
    }


    @Transactional
    public void disableJob(Long jobId, String email) {
        JobPost job = jobPostRepository.findById(jobId)
                .orElseThrow(() -> new EntityNotFoundException("Job not found"));


        if (!job.getRecruiter().getUser().getEmail().equals(email)) {
            throw new SecurityException("Not allowed to modify this job");
        }
        job.setStatus(JobStatus.DISABLED);
        jobPostRepository.save(job);
    }
    @Transactional
    public void enableJob(Long jobId, String email) {
        JobPost job = jobPostRepository.findById(jobId)
                .orElseThrow(() -> new EntityNotFoundException("Job not found"));

        if (!job.getRecruiter().getUser().getEmail().equals(email)) {
            throw new SecurityException("Not allowed to modify this job");
        }


        job.setStatus(JobStatus.ACTIVE);
        jobPostRepository.save(job);
    }



    private RecruiterProfileResponse mapToResponse(RecruiterProfile recruiter) {
        RecruiterProfileResponse response = new RecruiterProfileResponse();
        response.setRecruiterId(recruiter.getRecruiterId());
        response.setCompanyName(recruiter.getCompanyName());
        response.setDesignation(recruiter.getDesignation());
        response.setIndustry(recruiter.getIndustry());
        response.setProfileSummary(recruiter.getProfileSummary());
        response.setCompanySize(recruiter.getCompanySize());
        response.setEmail(recruiter.getUser().getEmail());
        List<Long> jobIds = recruiter.getJobPosts() != null
                ? recruiter.getJobPosts().stream().map(JobPost::getJobId).collect(Collectors.toList())
                : List.of();
        response.setJobIds(jobIds);
        return response;
    }
}
