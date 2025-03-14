package tech.zodiac.px_um.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tech.zodiac.px_um.model.ActionType;
import tech.zodiac.px_um.model.Status;
import tech.zodiac.px_um.model.UserActionLog;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface UserActionLogRepository extends JpaRepository<UserActionLog, Integer> {

    List<UserActionLog> findByUserId(Integer userId);

    List<UserActionLog> findByActionType(ActionType actionType);

    List<UserActionLog> findByStatus(Status status);

    List<UserActionLog> findByTimestampBetween(LocalDateTime start, LocalDateTime end);

    List<UserActionLog> findByUserIdAndActionType(Integer userId, ActionType actionType);
}