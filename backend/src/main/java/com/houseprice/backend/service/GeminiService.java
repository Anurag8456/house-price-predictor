package com.houseprice.backend.service;

import io.netty.channel.ChannelOption;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import reactor.netty.http.client.HttpClient;
import java.net.URI;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    private static final Logger log = LoggerFactory.getLogger(GeminiService.class);

    private final WebClient webClient;

    @Value("${gemini.api.key:}")
    private String apiKey;

    public GeminiService() {
        // Configure with 30-second timeout so we don't hang forever
        HttpClient httpClient = HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 10000)
                .responseTimeout(Duration.ofSeconds(30));

        this.webClient = WebClient.builder()
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();
    }

    public String generateInvestmentReport(Integer sqft, Integer bhk, Double predictedPrice, String propertyType, String location) {
        // If no API key is configured, degrade gracefully
        if (apiKey == null || apiKey.isBlank()) {
            log.warn("GEMINI_API_KEY not configured — returning fallback report");
            return "AI analysis is not configured. The prediction above is based on the XGBoost ML model.";
        }

        // Build a richer prompt that includes location and property type
        String locationContext = (location != null && !location.isBlank())
                ? " in " + location.substring(0, 1).toUpperCase() + location.substring(1)
                : "";
        String typeContext = (propertyType != null && !propertyType.isBlank())
                ? propertyType.substring(0, 1).toUpperCase() + propertyType.substring(1).replace("-", " ")
                : "Property";

        String promptText = String.format(
                "You are an expert real estate analyst in India. A user is looking at a %d BHK %s of size %d sqft%s. " +
                        "Our XGBoost model predicts the fair market value is ₹%.2f Lakhs. " +
                        "Write a short, highly professional 3-paragraph investment report analyzing: " +
                        "1) If this is a good size for this property type, " +
                        "2) What amenities and features to look out for, and " +
                        "3) A general market outlook for this area.",
                bhk, typeContext, sqft, locationContext, predictedPrice
        );

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", promptText)
                        ))
                )
        );

        try {
            // API key sent via header — never exposed in URLs/logs
            String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent";

            Map response = this.webClient.post()
                    .uri(URI.create(endpoint))
                    .header("x-goog-api-key", apiKey)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response != null && response.containsKey("candidates")) {
                List<?> candidates = (List<?>) response.get("candidates");
                Map<?, ?> firstCandidate = (Map<?, ?>) candidates.get(0);
                Map<?, ?> content = (Map<?, ?>) firstCandidate.get("content");
                List<?> parts = (List<?>) content.get("parts");
                Map<?, ?> firstPart = (Map<?, ?>) parts.get(0);

                return (String) firstPart.get("text");
            }
            return "Analysis currently unavailable.";

        } catch (Exception e) {
            log.warn("Gemini API call failed: {}", e.getMessage());
            return "AI analysis is temporarily unavailable. The prediction above is still valid based on the ML model.";
        }
    }
}