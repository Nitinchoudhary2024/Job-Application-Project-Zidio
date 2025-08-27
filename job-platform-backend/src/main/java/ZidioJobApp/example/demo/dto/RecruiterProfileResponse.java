package ZidioJobApp.example.demo.dto;

import lombok.Data;

import java.util.List;

   @Data
public class RecruiterProfileResponse {
    private Long recruiterId;
    private String companyName;
    private String designation;
    private String email;
    private List<Long> jobIds;
    private String industry;
    private String profileSummary;
    private Integer companySize;
}
