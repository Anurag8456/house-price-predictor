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
import org.springframework.web.reactive.function.client.WebClientRequestException;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;

@Service
public class MlEngineClient {

    private static final Logger log = LoggerFactory.getLogger(MlEngineClient.class);

    // Render free-tier cold starts can take 60-90s. Use generous but bounded timeouts.
    private static final int CONNECT_TIMEOUT_MS = 10_000;   // 10s to establish TCP
    private static final int RESPONSE_TIMEOUT_S = 90;       // 90s for cold-start response
    private static final int MAX_RETRIES = 1;               // retry once on transient failure
    private static final long RETRY_DELAY_MS = 3_000;       // 3s backoff between retries

    private final WebClient webClient;

    public MlEngineClient(@Value("${ml.engine.url:}") String mlEngineBaseUrl) {
        if (mlEngineBaseUrl == null || mlEngineBaseUrl.isBlank()) {
            log.warn("ML_ENGINE_URL not configured — ML predictions will be unavailable");
            this.webClient = WebClient.builder().build();
            return;
        }
        log.info("ML Engine configured at: {} (connect={}ms, response={}s, retries={})",
                mlEngineBaseUrl, CONNECT_TIMEOUT_MS, RESPONSE_TIMEOUT_S, MAX_RETRIES);

        HttpClient httpClient = HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, CONNECT_TIMEOUT_MS)
                .responseTimeout(Duration.ofSeconds(RESPONSE_TIMEOUT_S));

        this.webClient = WebClient.builder()
                .baseUrl(mlEngineBaseUrl)
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();
    }

    public Double getPredictedPrice(Integer sqft, Integer bath, Integer bhk) {
        MlRequest request = new MlRequest(sqft, bath, bhk);
        Exception lastException = null;

        for (int attempt = 0; attempt <= MAX_RETRIES; attempt++) {
            if (attempt > 0) {
                log.info("Retrying ML Engine call (attempt {}/{}) after {}ms delay...",
                        attempt + 1, MAX_RETRIES + 1, RETRY_DELAY_MS);
                try { Thread.sleep(RETRY_DELAY_MS); } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }

            long startTime = System.currentTimeMillis();
            try {
                MlResponse response = this.webClient.post()
                        .uri("/predict")
                        .bodyValue(request)
                        .retrieve()
                        .bodyToMono(MlResponse.class)
                        .block();

                long elapsed = System.currentTimeMillis() - startTime;
                Double price = (response != null && response.getPredictedPrice() != null)
                        ? response.getPredictedPrice()
                        : 0.0;
                log.info("ML Engine responded in {}ms — predicted_price={}", elapsed, price);
                return price;

            } catch (WebClientRequestException e) {
                long elapsed = System.currentTimeMillis() - startTime;
                lastException = e;
                String errorType = e.getClass().getSimpleName();
                if (e.getCause() != null) {
                    errorType += " (" + e.getCause().getClass().getSimpleName() + ")";
                }
                log.warn("ML Engine request failed on attempt {} after {}ms: {} — {}",
                        attempt + 1, elapsed, errorType, e.getMessage());

            } catch (Exception e) {
                long elapsed = System.currentTimeMillis() - startTime;
                lastException = e;
                log.warn("ML Engine call failed on attempt {} after {}ms: {}",
                        attempt + 1, elapsed, e.getMessage());
            }
        }

        // All retries exhausted
        String detail = lastException != null ? lastException.getMessage() : "unknown error";
        log.error("ML Engine call failed after {} attempts. Last error: {}", MAX_RETRIES + 1, detail);
        throw new RuntimeException("ML Engine is temporarily unavailable. Please try again.", lastException);
    }
}