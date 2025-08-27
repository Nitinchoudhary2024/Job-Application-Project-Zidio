package ZidioJobApp.example.demo.service;

import ZidioJobApp.example.demo.model.JobPost;
import ZidioJobApp.example.demo.model.RecruiterProfile;
import ZidioJobApp.example.demo.repository.JobPostRepository;
import ZidioJobApp.example.demo.repository.RecruiterProfileRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobPostService {

    private final JobPostRepository jobPostRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;

    public JobPostService(JobPostRepository jobPostRepository, RecruiterProfileRepository recruiterProfileRepository) {
        this.jobPostRepository = jobPostRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
    }



    
    public JobPost updateJob(String email, Long jobId, JobPost updatedJob) {
        JobPost job = jobPostRepository.findById(jobId)
                .orElseThrow(() -> new EntityNotFoundException("Job not found"));

        if (!job.getRecruiter().getUser().getEmail().equals(email)) {
            throw new SecurityException("Not allowed to update this job");
        }


        job.setJobTitle(updatedJob.getJobTitle());
        job.setJobDesc(updatedJob.getJobDesc());
        job.setJobLocation(updatedJob.getJobLocation());
        job.setJobReqExperience(updatedJob.getJobReqExperience());
        job.setJobType(updatedJob.getJobType());
        job.setJobTechStack(updatedJob.getJobTechStack());
        return jobPostRepository.save(job);
    }




    public List<JobPost> getAllJobs() {
        return jobPostRepository.findAll();
    }

    public List<JobPost> searchJobs(String title, String location) {
        if ((title == null || title.isEmpty()) && (location == null || location.isEmpty())) {
            return getAllJobs();
        }
        return jobPostRepository.findByJobTitleContainingIgnoreCaseAndJobLocationContainingIgnoreCase(
                title != null ? title : "",
                location != null ? location : ""
        );
    }


}
