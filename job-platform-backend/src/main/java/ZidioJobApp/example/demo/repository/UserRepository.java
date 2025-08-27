package ZidioJobApp.example.demo.repository;

import ZidioJobApp.example.demo.model.Role;
import ZidioJobApp.example.demo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User,Long> {
    List<User> findByActiveTrue();
    Optional<User> findByEmail(String email);
    Optional<User> findByRole(Role role);
    boolean existsByEmail(String email);
}
