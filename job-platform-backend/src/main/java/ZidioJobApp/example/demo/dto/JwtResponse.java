package ZidioJobApp.example.demo.dto;

import ZidioJobApp.example.demo.model.Role;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private Role role;
}
