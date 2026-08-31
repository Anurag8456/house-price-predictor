package com.houseprice.backend;

import com.houseprice.backend.dto.PredictionRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class PredictionRequestValidationTest {

    private static Validator validator;

    @BeforeAll
    static void setupValidator() {
        try (ValidatorFactory factory = Validation.buildDefaultValidatorFactory()) {
            validator = factory.getValidator();
        }
    }

    private PredictionRequest createValidRequest() {
        PredictionRequest req = new PredictionRequest();
        req.setSqft(1500);
        req.setBath(2);
        req.setBhk(3);
        return req;
    }

    @Test
    void validRequestShouldHaveNoViolations() {
        PredictionRequest req = createValidRequest();
        Set<ConstraintViolation<PredictionRequest>> violations = validator.validate(req);
        assertTrue(violations.isEmpty(), "Valid request should have no violations");
    }

    @Test
    void nullSqftShouldFail() {
        PredictionRequest req = createValidRequest();
        req.setSqft(null);
        Set<ConstraintViolation<PredictionRequest>> violations = validator.validate(req);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("sqft")));
    }

    @Test
    void sqftBelow100ShouldFail() {
        PredictionRequest req = createValidRequest();
        req.setSqft(50);
        Set<ConstraintViolation<PredictionRequest>> violations = validator.validate(req);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("sqft")));
    }

    @Test
    void sqftAbove50000ShouldFail() {
        PredictionRequest req = createValidRequest();
        req.setSqft(60000);
        Set<ConstraintViolation<PredictionRequest>> violations = validator.validate(req);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("sqft")));
    }

    @Test
    void bathBelow1ShouldFail() {
        PredictionRequest req = createValidRequest();
        req.setBath(0);
        Set<ConstraintViolation<PredictionRequest>> violations = validator.validate(req);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("bath")));
    }

    @Test
    void bhkBelow1ShouldFail() {
        PredictionRequest req = createValidRequest();
        req.setBhk(0);
        Set<ConstraintViolation<PredictionRequest>> violations = validator.validate(req);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("bhk")));
    }

    @Test
    void nullBathShouldFail() {
        PredictionRequest req = createValidRequest();
        req.setBath(null);
        Set<ConstraintViolation<PredictionRequest>> violations = validator.validate(req);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("bath")));
    }

    @Test
    void nullBhkShouldFail() {
        PredictionRequest req = createValidRequest();
        req.setBhk(null);
        Set<ConstraintViolation<PredictionRequest>> violations = validator.validate(req);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("bhk")));
    }

    @Test
    void boundaryValuesShouldPass() {
        PredictionRequest req = new PredictionRequest();
        req.setSqft(100);   // min
        req.setBath(1);      // min
        req.setBhk(1);       // min
        Set<ConstraintViolation<PredictionRequest>> violations = validator.validate(req);
        assertTrue(violations.isEmpty(), "Boundary values should pass");
    }
}
