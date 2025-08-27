package ZidioJobApp.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class JobApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long jobApplicationId;

    private LocalDateTime jobAppliedDate;

    @ManyToOne
    @JoinColumn(name = "job_post_id")
    @JsonIgnore
    private JobPost jobPost;

    @ManyToOne
    @JoinColumn(name = "job_seeker_profile_id")
    @JsonIgnore
    private JobSeekerProfile jobSeekerProfile;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private JobApplicationStatus status = JobApplicationStatus.PENDING;

    @PrePersist
    void setDefaultAppliedDate() {
        if (jobAppliedDate == null) {
            jobAppliedDate = LocalDateTime.now();
        }
    }
}
