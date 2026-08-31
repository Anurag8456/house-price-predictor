package com.houseprice.backend.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class PredictionRequest {

    @NotNull(message = "sqft is required")
    @Min(value = 100, message = "sqft must be at least 100")
    @Max(value = 50000, message = "sqft cannot exceed 50000")
    private Integer sqft;

    @NotNull(message = "bath is required")
    @Min(value = 1, message = "bath must be at least 1")
    @Max(value = 20, message = "bath cannot exceed 20")
    private Integer bath;

    @NotNull(message = "bhk is required")
    @Min(value = 1, message = "bhk must be at least 1")
    @Max(value = 20, message = "bhk cannot exceed 20")
    private Integer bhk;

    private String propertyType;
    private String location;
}