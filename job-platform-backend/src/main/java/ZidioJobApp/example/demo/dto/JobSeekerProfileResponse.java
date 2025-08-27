package ZidioJobApp.example.demo.dto;

import lombok.Data;
import java.util.List;

@Data
public class JobSeekerProfileResponse {
    private Long id;
    private String fullName;
    private List<String> skills;
    private String resumeLink;
    private String email;
    private Integer experience;
    private String currentCompany;
    private String profileSummary;


    public String getStatus() {
        return (experience == null || experience == 0 || currentCompany == null || currentCompany.isEmpty())
                ? "Fresher"
                : "Working at " + currentCompany;
    }
}
