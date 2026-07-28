package com.houseprice.backend.service;

import com.houseprice.backend.dto.MlRequest;
import com.houseprice.backend.dto.MlResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class MlEngineClient {

    private final WebClient webClient;

    public MlEngineClient(@Value("${ml.engine.url}") String mlEngineBaseUrl) {
        this.webClient = WebClient.create(mlEngineBaseUrl);
    }

    public Double getPredictedPrice(Integer sqft, Integer bath, Integer bhk) {
        MlRequest request = new MlRequest(sqft, bath, bhk);

        MlResponse response = this.webClient.post()
                .uri("/predict")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(MlResponse.class)
                .block();

        return (response != null && response.getPredictedPrice() != null)
                ? response.getPredictedPrice()
                : 0.0;
    }
}