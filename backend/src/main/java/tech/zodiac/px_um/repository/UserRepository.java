package tech.zodiac.px_um.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tech.zodiac.px_um.model.User;

public interface UserRepository extends JpaRepository<User, Integer> { }
