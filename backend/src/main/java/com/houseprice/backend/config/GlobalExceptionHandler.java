package com.houseprice.backend.config;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntimeException(RuntimeException ex) {
        String message = ex.getMessage();
        if (message == null) message = "An unexpected error occurred.";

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

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGenericException(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "error", "An unexpected error occurred. Please try again.",
                "status", "500"
        ));
    }
}
