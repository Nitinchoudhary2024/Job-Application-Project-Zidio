package ZidioJobApp.example.demo.dto;

import lombok.Data;
import java.util.List;

@Data
public class JobSeekerProfileRequest {
    private String fullName;
    private List<String> skills;
    private String resumeLink;
    private Integer experience;
    private String currentCompany;
    private String profileSummary;
}
