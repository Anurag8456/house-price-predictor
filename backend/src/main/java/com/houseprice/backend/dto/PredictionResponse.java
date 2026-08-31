package com.houseprice.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PredictionResponse {
    private Double predictedPrice;
    private String aiReport;
    private Double pricePerSqft;
    private Integer confidence;
}