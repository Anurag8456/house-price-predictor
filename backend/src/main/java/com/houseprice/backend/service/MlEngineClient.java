package com.houseprice.backend.service;

import com.houseprice.backend.dto.MlRequest;
import com.houseprice.backend.dto.MlResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class MlEngineClient {

    private final WebClient webClient;

    // FIX: Removed the injected Builder and used WebClient.create() directly
    public MlEngineClient() {
        this.webClient = WebClient.create("http://127.0.0.1:8000");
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