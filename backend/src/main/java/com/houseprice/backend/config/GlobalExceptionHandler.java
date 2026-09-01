package com.houseprice.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntimeException(RuntimeException ex) {
        String message = ex.getMessage();
        if (message == null) message = "An unexpected error occurred.";

        log.error("RuntimeException: {}", message, ex);

        // Determine if it's a downstream service failure or something else
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        if (message.contains("ML Engine")) {
            status = HttpStatus.BAD_GATEWAY; // 502 — upstream service failed
        } else if (message.contains("timeout") || message.contains("Timeout")) {
            status = HttpStatus.GATEWAY_TIMEOUT; // 504 — upstream timed out
        }

        return ResponseEntity.status(status).body(Map.of(
                "error", message,
                "status", String.valueOf(status.value())
        ));
    }

    // Catch Spring Boot's "no handler found" for unmatched routes → return 404, not 500
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<Map<String, String>> handleNoResourceFound(NoResourceFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                "error", "Not found: " + ex.getResourcePath(),
                "status", "404"
        ));
    }

    // Catch classic 404 (Spring Boot 2.x style)
    @ExceptionHandler(org.springframework.web.servlet.mvc.support.DefaultHandlerExceptionResolver.class)
    public ResponseEntity<Map<String, String>> handleDefaultHandler(
            org.springframework.web.servlet.mvc.support.DefaultHandlerExceptionResolver ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                "error", "Not found",
                "status", "404"
        ));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGenericException(Exception ex) {
        log.error("Unhandled exception: {}", ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "error", "An unexpected error occurred. Please try again.",
                "status", "500"
        ));
    }
}
