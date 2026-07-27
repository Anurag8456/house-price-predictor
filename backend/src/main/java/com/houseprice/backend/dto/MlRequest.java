package com.houseprice.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MlRequest {
    private Integer sqft;
    private Integer bath;
    private Integer bhk;
}