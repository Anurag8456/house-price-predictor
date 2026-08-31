package com.houseprice.backend.service;

import com.houseprice.backend.dto.MlRequest;
import com.houseprice.backend.dto.MlResponse;
import io.netty.channel.ChannelOption;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;

@Service
public class MlEngineClient {

    private static final Logger log = LoggerFactory.getLogger(MlEngineClient.class);

    private final WebClient webClient;

    public MlEngineClient(@Value("${ml.engine.url}") String mlEngineBaseUrl) {
        // 1. Configure the underlying Netty HTTP client with 30-second timeouts
        //    (enough for cold-start on free-tier, but won't hang forever)
        HttpClient httpClient = HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 10000)
                .responseTimeout(Duration.ofSeconds(30));

        // 2. Build the WebClient using our custom HTTP client
        this.webClient = WebClient.builder()
                .baseUrl(mlEngineBaseUrl)
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();
    }

    public Double getPredictedPrice(Integer sqft, Integer bath, Integer bhk) {
        MlRequest request = new MlRequest(sqft, bath, bhk);

        try {
            MlResponse response = this.webClient.post()
                    .uri("/predict")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(MlResponse.class)
                    .block();

            return (response != null && response.getPredictedPrice() != null)
                    ? response.getPredictedPrice()
                    : 0.0;
        } catch (Exception e) {
            log.error("ML Engine call failed: {}", e.getMessage());
            throw new RuntimeException("ML Engine is temporarily unavailable. Please try again.", e);
        }
    }
}