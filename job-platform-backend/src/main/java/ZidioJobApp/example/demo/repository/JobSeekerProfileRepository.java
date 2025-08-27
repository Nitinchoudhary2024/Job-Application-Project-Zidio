package ZidioJobApp.example.demo.repository;

import ZidioJobApp.example.demo.model.JobApplication;
import ZidioJobApp.example.demo.model.JobSeekerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;



import java.util.List;
import java.util.Optional;


@Repository
public interface JobSeekerProfileRepository extends JpaRepository<JobSeekerProfile,Long> {
    Optional<JobSeekerProfile> findByUser_Email(String email);

    Optional<JobSeekerProfile> findByUserEmail(String email);
}