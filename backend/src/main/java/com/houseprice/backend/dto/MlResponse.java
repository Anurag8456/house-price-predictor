package com.houseprice.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class MlResponse {
    private String status;

    @JsonProperty("predicted_price")
    private Double predictedPrice;
}