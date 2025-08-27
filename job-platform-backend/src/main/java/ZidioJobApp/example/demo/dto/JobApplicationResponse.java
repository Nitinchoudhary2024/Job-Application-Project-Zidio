package ZidioJobApp.example.demo.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class JobApplicationResponse {
    private Long applicationId;
    private String jobSeekerName;
    private String jobSeekerEmail;
    private String status;
    private Long jobId;
    private String jobTitle;
    private String resume;
    private Integer experience;
    private String currentCompany;
    private String profileSummary;
    private List<String> techStack;
    private LocalDateTime appliedAt;

}
