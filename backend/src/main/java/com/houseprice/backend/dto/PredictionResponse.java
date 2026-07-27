package com.houseprice.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PredictionResponse {
    private Double predictedPrice;
    private String aiReport;
}