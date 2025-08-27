package ZidioJobApp.example.demo.repository;

import ZidioJobApp.example.demo.model.JobApplication;
import ZidioJobApp.example.demo.model.JobPost;
import ZidioJobApp.example.demo.model.JobSeekerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    // Check if a JobSeeker already applied to a specific JobPost
    boolean existsByJobSeekerProfileAndJobPost(JobSeekerProfile jobSeekerProfile, JobPost jobPost);

    // Get all applications by a specific JobSeeker
    List<JobApplication> findByJobSeekerProfile(JobSeekerProfile jobSeekerProfile);

    // Get all applications for a specific JobPost
    List<JobApplication> findByJobPost(JobPost jobPost);
}
