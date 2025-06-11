package tech.zodiac.px_um.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import tech.zodiac.px_um.model.Reading;
import tech.zodiac.px_um.model.User;

public interface ReadingRepository extends JpaRepository<Reading, Integer> {
    List<Reading> findByUser(User user, Pageable pageable);
}
