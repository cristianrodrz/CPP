package tech.zodiac.epicwriter.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.function.BiConsumer;
import java.util.function.Supplier;

@Component
@Slf4j
public class RequestWithRetry {

    private static final int DEFAULT_MAX_RETRIES = 3;
    private static final Duration DEFAULT_WAIT_TIME = Duration.ofSeconds(2);

    /**
     * Execute a request with retry logic and callback support
     * 
     * @param requestName Description of the request for logging
     * @param maxRetries Maximum number of retry attempts
     * @param waitTime Duration to wait between retries
     * @param onRetry Callback executed on each retry (receives attempt number and max retries)
     * @param request The actual request to execute
     * @return The result of the request
     */
    public <T> T execute(String requestName, int maxRetries, Duration waitTime, 
                        BiConsumer<Integer, Integer> onRetry, Supplier<T> request) {
        int attempt = 0;
        Exception lastException = null;

        while (attempt < maxRetries) {
            attempt++;
            try {
                log.info("Executing {} (attempt {}/{})", requestName, attempt, maxRetries);
                
                // Call the retry callback if this is a retry (attempt > 1)
                if (attempt > 1 && onRetry != null) {
                    onRetry.accept(attempt, maxRetries);
                }
                
                T result = request.get();
                
                if (attempt > 1) {
                    log.info("{} succeeded on attempt {}/{}", requestName, attempt, maxRetries);
                }
                
                return result;
                
            } catch (Exception e) {
                lastException = e;
                log.warn("{} failed on attempt {}/{}: {}", 
                    requestName, attempt, maxRetries, e.getMessage());
                
                if (attempt < maxRetries) {
                    long waitMillis = waitTime.toMillis();
                    log.info("Waiting {}ms before retry...", waitMillis);
                    
                    try {
                        Thread.sleep(waitMillis);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        throw new RuntimeException("Retry interrupted", ie);
                    }
                } else {
                    log.error("{} failed after {} attempts", requestName, maxRetries);
                }
            }
        }

        throw new RuntimeException(
            String.format("%s failed after %d attempts", requestName, maxRetries), 
            lastException
        );
    }

    /**
     * Execute a request with retry logic (original method - no callback)
     * 
     * @param requestName Description of the request for logging
     * @param maxRetries Maximum number of retry attempts
     * @param waitTime Duration to wait between retries
     * @param request The actual request to execute
     * @return The result of the request
     */
    public <T> T execute(String requestName, int maxRetries, Duration waitTime, Supplier<T> request) {
        return execute(requestName, maxRetries, waitTime, null, request);
    }

    /**
     * Execute with default retry settings (3 retries, 2 second wait)
     */
    public <T> T execute(String requestName, Supplier<T> request) {
        return execute(requestName, DEFAULT_MAX_RETRIES, DEFAULT_WAIT_TIME, null, request);
    }

    /**
     * Execute with custom retry count but default wait time
     */
    public <T> T executeWithRetries(String requestName, int maxRetries, Supplier<T> request) {
        return execute(requestName, maxRetries, DEFAULT_WAIT_TIME, null, request);
    }
}
