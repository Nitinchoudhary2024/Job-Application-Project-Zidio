package ZidioJobApp.example.demo.repository;

import ZidioJobApp.example.demo.model.RecruiterProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RecruiterProfileRepository extends JpaRepository<RecruiterProfile, Long> {


    Optional<RecruiterProfile> findByUser_Email(String email);
}
