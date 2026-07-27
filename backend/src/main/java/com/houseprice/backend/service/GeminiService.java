package com.houseprice.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import java.net.URI;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    private final WebClient webClient;

    @Value("${gemini.api.key}")
    private String apiKey;

    public GeminiService() {
        // FIX 1: Initialized without a base URL to allow absolute URI parsing below
        this.webClient = WebClient.create();
    }

    public String generateInvestmentReport(Integer sqft, Integer bhk, Double predictedPrice) {
        String promptText = String.format(
                "You are an expert real estate analyst. A user is looking at a %d BHK property of size %d sqft. " +
                        "Our XGBoost model predicts the fair market value is ₹%.2f Lakhs. " +
                        "Write a short, highly professional 3-paragraph investment report analyzing if this is a good size, " +
                        "what amenities to look out for, and a general market outlook.",
                bhk, sqft, predictedPrice
        );

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", promptText)
                        ))
                )
        );

        try {
            // FIX 2: Constructed the explicit absolute URL containing the flash-lite model and your API key
            String explicitUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=" + apiKey;

            Map response = this.webClient.post()
                    // FIX 3: Passed java.net.URI to strictly prevent Spring from URL-encoding the colon (:)
                    .uri(URI.create(explicitUrl))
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
            return "Error generating AI report: " + e.getMessage();
        }
    }
}