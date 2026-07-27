package com.houseprice.backend.dto;

import lombok.Data;

@Data
public class PredictionRequest {
    private Integer sqft;
    private Integer bath;
    private Integer bhk;
}