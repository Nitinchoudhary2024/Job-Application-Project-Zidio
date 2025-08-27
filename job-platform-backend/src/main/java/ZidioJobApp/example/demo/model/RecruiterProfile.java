package ZidioJobApp.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class RecruiterProfile {

    @Id
    private Long recruiterId;

    private String companyName;
    private String designation;


    private String industry;
    private String profileSummary;
    private Integer companySize;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @OneToMany(mappedBy = "recruiter", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<JobPost> jobPosts;
}
