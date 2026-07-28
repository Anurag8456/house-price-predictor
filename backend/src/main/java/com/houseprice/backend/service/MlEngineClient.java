package com.houseprice.backend.service;

import com.houseprice.backend.dto.MlRequest;
import com.houseprice.backend.dto.MlResponse;
import io.netty.channel.ChannelOption;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;

@Service
public class MlEngineClient {

    private final WebClient webClient;

    public MlEngineClient(@Value("${ml.engine.url}") String mlEngineBaseUrl) {
        // 1. Configure the underlying Netty HTTP client with 60-second timeouts
        HttpClient httpClient = HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 60000)
                .responseTimeout(Duration.ofSeconds(60));

        // 2. Build the WebClient using our custom HTTP client
        this.webClient = WebClient.builder()
                .baseUrl(mlEngineBaseUrl)
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();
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