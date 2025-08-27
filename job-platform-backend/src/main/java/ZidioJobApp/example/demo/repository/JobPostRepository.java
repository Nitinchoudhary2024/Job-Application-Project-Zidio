package ZidioJobApp.example.demo.repository;

import ZidioJobApp.example.demo.model.JobPost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface JobPostRepository extends JpaRepository<JobPost, Long>{
    List<JobPost> findByRecruiterRecruiterId(Long recruiterId);


    List<JobPost> findByJobTitleContainingIgnoreCaseAndJobLocationContainingIgnoreCase(String s, String s1);
}
