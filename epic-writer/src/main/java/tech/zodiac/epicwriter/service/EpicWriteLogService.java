package tech.zodiac.epicwriter.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import tech.zodiac.epicwriter.domain.EpicWriteLog;
import tech.zodiac.epicwriter.repo.EpicWriteLogRepository;

/**
 * Service for logging Epic write attempts to the database
 * Tracks status and events for authentication and observation writing
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EpicWriteLogService {

    private final EpicWriteLogRepository epicWriteLogRepository;

    // Status constants
    public static final String STATUS_ATTEMPTING = "Attempting";
    public static final String STATUS_SUCCESS = "Success";
    public static final String STATUS_FAILED = "Failed";
    public static final String STATUS_RETRYING = "Retrying";

    // Event constants
    public static final String EVENT_AUTHENTICATING = "Authenticating";
    public static final String EVENT_WRITING_OBSERVATION = "WritingObservation";
    public static final String EVENT_TOKEN_REFRESH = "TokenRefresh";

    /**
     * Log an Epic write attempt
     * 
     * @param status One of: Attempting, Success, Failed, Retrying
     * @param event One of: Authenticating, WritingObservation, TokenRefresh
     * @param observationId Optional observation ID or additional message
     */
    public void log(String status, String event, String observationId) {
        try {
            EpicWriteLog logEntry = EpicWriteLog.builder()
                    .status(status)
                    .event(event)
                    .message(observationId)
                    .build();
            
            epicWriteLogRepository.save(logEntry);
            log.debug("Logged Epic write attempt: status={}, event={}, observationId={}", 
                    status, event, observationId);
        } catch (Exception e) {
            log.error("Failed to log Epic write attempt to database: status={}, event={}, observationId={}", 
                    status, event, observationId, e);
        }
    }

    /**
     * Log authentication attempt
     */
    public void logAuthAttempt(String observationId) {
        log(STATUS_ATTEMPTING, EVENT_AUTHENTICATING, observationId);
    }

    /**
     * Log authentication success
     */
    public void logAuthSuccess(String observationId) {
        log(STATUS_SUCCESS, EVENT_AUTHENTICATING, observationId);
    }

    /**
     * Log authentication failure
     */
    public void logAuthFailure(String observationId) {
        log(STATUS_FAILED, EVENT_AUTHENTICATING, observationId);
    }

    /**
     * Log authentication retry
     */
    public void logAuthRetry(String observationId) {
        log(STATUS_RETRYING, EVENT_AUTHENTICATING, observationId);
    }

    /**
     * Log token refresh attempt
     */
    public void logTokenRefreshAttempt(String message) {
        log(STATUS_ATTEMPTING, EVENT_TOKEN_REFRESH, message);
    }

    /**
     * Log token refresh success
     */
    public void logTokenRefreshSuccess(String message) {
        log(STATUS_SUCCESS, EVENT_TOKEN_REFRESH, message);
    }

    /**
     * Log token refresh failure
     */
    public void logTokenRefreshFailure(String message) {
        log(STATUS_FAILED, EVENT_TOKEN_REFRESH, message);
    }

    /**
     * Log observation writing attempt
     */
    public void logObservationAttempt(String observationId) {
        log(STATUS_ATTEMPTING, EVENT_WRITING_OBSERVATION, observationId);
    }

    /**
     * Log observation writing success
     */
    public void logObservationSuccess(String observationId) {
        log(STATUS_SUCCESS, EVENT_WRITING_OBSERVATION, observationId);
    }

    /**
     * Log observation writing failure
     */
    public void logObservationFailure(String observationId) {
        log(STATUS_FAILED, EVENT_WRITING_OBSERVATION, observationId);
    }

    /**
     * Log observation writing retry
     */
    public void logObservationRetry(String observationId) {
        log(STATUS_RETRYING, EVENT_WRITING_OBSERVATION, observationId);
    }
}
