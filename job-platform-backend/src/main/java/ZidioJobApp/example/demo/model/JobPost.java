package ZidioJobApp.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class JobPost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long jobId;

    private String jobDesc;
    private String jobTitle;
    private int jobReqExperience;

    private boolean active = true;

    @ElementCollection
    @CollectionTable(name = "job_post_tech_stack", joinColumns = @JoinColumn(name = "job_post_id"))
    @Column(name = "tech")
    private List<String> jobTechStack;

    private String jobLocation;

    private LocalDateTime postedDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private JobType jobType;

    private String companyName;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private JobStatus status = JobStatus.ACTIVE;

    @ManyToOne
    @JoinColumn(name = "recruiter_id")
    @JsonIgnore
    private RecruiterProfile recruiter;

    @PrePersist
    void setDefaultPostedDate() {
        if (postedDate == null) {
            postedDate = LocalDateTime.now();
        }
    }
}
