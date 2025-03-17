package tech.zodiac.px_um.service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import tech.zodiac.px_um.model.ActionType;
import tech.zodiac.px_um.model.Status;
import tech.zodiac.px_um.model.User;
import tech.zodiac.px_um.repository.UserActionLogRepository;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserActionLogService {
    private final UserActionLogRepository userActionLogRepository;

    @Transactional
    public void logUserAction(User user, ActionType actionType, Status status, String details, String ipAddress){

    }
}
