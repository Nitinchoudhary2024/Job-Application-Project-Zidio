package ZidioJobApp.example.demo.dto;

import ZidioJobApp.example.demo.model.Role;
import lombok.Data;

@Data
public class UserDTO {

    private String email;
    private String password;
    private Role role;
}
