package ZidioJobApp.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
@Data
public class JobSeekerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long jobSeekerId;

    private String fullName;

    @ElementCollection
    @CollectionTable(name = "job_seeker_profile_skills",joinColumns = @JoinColumn(name = "job_seeker_profile_user_id"))
    @Column(name = "skill")
    private List<String> skills;

    private String resumeLink;
    private Integer experience;
    private String currentCompany;
    private String profileSummary;


    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;
}
