package tech.zodiac.px_um.repository;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tech.zodiac.px_um.model.Role;
import tech.zodiac.px_um.model.User;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer> {
    Optional<User> findByEmail(String email);
    List<User> findAllByNameContainingIgnoreCase(String name, Pageable pageable);
    List<User> findAllByRole(Role role, Pageable pageable);
    List<User> findAllByRoleAndNameContainingIgnoreCase(Role role, String name, Pageable pageable);
}
