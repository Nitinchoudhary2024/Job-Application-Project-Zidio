package ZidioJobApp.example.demo.dto;

import lombok.Data;

@Data
public class RecruiterProfileRequest {
    private String companyName;
    private String designation;
    private String industry;
    private Integer companySize;
    private String profileSummary;
}
