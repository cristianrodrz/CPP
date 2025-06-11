package tech.zodiac.px_um.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import tech.zodiac.px_um.dto.ReadingDto;
import tech.zodiac.px_um.exception.ReadingNotFoundException;
import tech.zodiac.px_um.model.Reading;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.repository.ReadingRepository;
import tech.zodiac.px_um.utils.PaginationUtils;

@Service
public class ReadingService {
    @Autowired
    private ReadingRepository readingRepository;

    public Reading create(User user, ReadingDto reading) {
        Reading readingEntity = new Reading(user, reading.getDetails());
        Reading savedReading = readingRepository.save(readingEntity);

        return savedReading;
    }

    public List<Reading> findAll() {
        return readingRepository.findAll();
    }

    public List<Reading> findByUser(User user, Optional<String> page) {
        Pageable pageable = PaginationUtils.getPageable(page);
        return readingRepository.findByUser(user, pageable);
    }

    public Reading getReadingById(Integer id) {
        return readingRepository.findById(id)
                .orElseThrow(() -> new ReadingNotFoundException("Reading not found"));
    }
}
