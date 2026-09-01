package com.houseprice.backend.controller;

import com.houseprice.backend.dto.PredictionRequest;
import com.houseprice.backend.dto.PredictionResponse;
import com.houseprice.backend.model.PropertyQuery;
import com.houseprice.backend.service.DatabaseService;
import com.houseprice.backend.service.GeminiService;
import com.houseprice.backend.service.MlEngineClient;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "House Price Prediction", description = "Predict real estate prices using XGBoost ML + Gemini AI")
// CORS is configured in WebConfig.java — do not add @CrossOrigin here
public class PredictionController {

    private static final Logger log = LoggerFactory.getLogger(PredictionController.class);

    private final DatabaseService databaseService;
    private final MlEngineClient mlEngineClient;
    private final GeminiService geminiService;

    // Injecting all of our services
    public PredictionController(DatabaseService databaseService, MlEngineClient mlEngineClient, GeminiService geminiService) {
        this.databaseService = databaseService;
        this.mlEngineClient = mlEngineClient;
        this.geminiService = geminiService;
    }

    private final ExecutorService executor = Executors.newCachedThreadPool();

    @PostMapping("/predict")
    @Operation(summary = "Predict house price", description = "Returns XGBoost prediction + Gemini AI investment report", responses = {
            @ApiResponse(responseCode = "200", description = "Prediction successful"),
            @ApiResponse(responseCode = "400", description = "Invalid input parameters"),
            @ApiResponse(responseCode = "502", description = "ML Engine unavailable")
    })
    public PredictionResponse predictHousePrice(@Valid @RequestBody PredictionRequest request) {

        log.info("--- NEW PREDICTION REQUEST ---");
        log.info("1. Saving raw input to Supabase...");
        PropertyQuery savedQuery = databaseService.saveQuery(
                request.getSqft(),
                request.getBath(),
                request.getBhk()
        );
        log.info("2. Calling Python XGBoost Engine...");
        long mlStart = System.currentTimeMillis();
        Double price = mlEngineClient.getPredictedPrice(
                request.getSqft(), request.getBath(), request.getBhk());
        log.info("2b. ML Engine returned price={} in {}ms", price, System.currentTimeMillis() - mlStart);

        log.info("3. Python returned price: {}. Calling Gemini AI...", price);
        String report = geminiService.generateInvestmentReport(
                request.getSqft(),
                request.getBhk(),
                price,
                request.getPropertyType(),
                request.getLocation()
        );

        log.info("4. Gemini finished. Saving final results to Supabase...");
        databaseService.saveResult(savedQuery, price, report);

        // Compute additional fields the frontend expects
        Double pricePerSqft = (request.getSqft() != null && request.getSqft() > 0)
                ? Math.round((price * 100000.0 / request.getSqft()) * 100.0) / 100.0  // Convert Lakhs to actual price, then per sqft
                : 0.0;
        Integer confidence = calculateConfidence(request.getSqft(), request.getBhk());

        log.info("5. Success! Returning payload.");
        return new PredictionResponse(price, report, pricePerSqft, confidence);
    }

    // ──────────────────────────────────────────────────────────────────
    // SSE Streaming Endpoint — sends progress events as each step runs
    // ──────────────────────────────────────────────────────────────────
    @PostMapping(value = "/predict/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "Stream prediction with progress", description = "SSE endpoint that sends real-time progress updates as each step completes")
    public SseEmitter predictHousePriceStream(@Valid @RequestBody PredictionRequest request) {
        // 5-minute timeout — enough for cold-start + Gemini + DB writes
        SseEmitter emitter = new SseEmitter(300_000L);

        executor.execute(() -> {
            PropertyQuery savedQuery = null;
            try {
                // Step 1: Save query to DB
                sendProgress(emitter, "query", "in_progress", "Saving property query to database...");
                savedQuery = databaseService.saveQuery(
                        request.getSqft(), request.getBath(), request.getBhk());
                sendProgress(emitter, "query", "done", "Query saved.");

                // Step 2: Call ML Engine
                sendProgress(emitter, "ml", "in_progress", "Calling XGBoost prediction engine...");
                Double price = mlEngineClient.getPredictedPrice(
                        request.getSqft(), request.getBath(), request.getBhk());
                sendProgress(emitter, "ml", "done", String.format("Prediction received: ₹%.2f Lakhs", price));

                // Step 3: Call Gemini AI
                sendProgress(emitter, "ai", "in_progress", "Generating AI investment analysis...");
                String report = geminiService.generateInvestmentReport(
                        request.getSqft(), request.getBhk(), price,
                        request.getPropertyType(), request.getLocation());
                sendProgress(emitter, "ai", "done", "Analysis complete.");

                // Step 4: Save final results
                sendProgress(emitter, "save", "in_progress", "Saving results...");
                databaseService.saveResult(savedQuery, price, report);
                sendProgress(emitter, "save", "done", "Results saved.");

                // Compute extra fields
                Double pricePerSqft = (request.getSqft() != null && request.getSqft() > 0)
                        ? Math.round((price * 100000.0 / request.getSqft()) * 100.0) / 100.0
                        : 0.0;
                Integer confidence = calculateConfidence(request.getSqft(), request.getBhk());

                // Send final result as a complete event with type "result"
                PredictionResponse result = new PredictionResponse(price, report, pricePerSqft, confidence);
                emitter.send(SseEmitter.event()
                        .name("result")
                        .data(result));

                emitter.complete();

            } catch (IOException e) {
                log.error("SSE send failed: {}", e.getMessage());
                emitter.completeWithError(e);
            } catch (Exception e) {
                log.error("Prediction pipeline failed: {}", e.getMessage());
                try {
                    String errorMsg = e.getMessage();
                    if (errorMsg == null || errorMsg.isBlank()) errorMsg = "Prediction failed: " + e.getClass().getSimpleName();
                    sendProgress(emitter, "error", "error", errorMsg);
                    emitter.complete();
                } catch (IOException ignored) {
                    emitter.completeWithError(e);
                }
            }
        });

        return emitter;
    }

    private void sendProgress(SseEmitter emitter, String step, String status, String message) throws IOException {
        emitter.send(SseEmitter.event()
                .name("progress")
                .data(Map.of("step", step, "status", status, "message", message)));
    }

    /**
     * Simple confidence heuristic based on how typical the property is.
     * More common property sizes get higher confidence.
     */
    private Integer calculateConfidence(Integer sqft, Integer bhk) {
        // Baseline confidence
        int confidence = 70;

        // Properties between 500-3000 sqft are most common in the dataset
        if (sqft >= 500 && sqft <= 3000) confidence += 10;
        else if (sqft > 3000 && sqft <= 5000) confidence += 5;
        else confidence -= 5;

        // BHK 1-4 is most common
        if (bhk >= 1 && bhk <= 4) confidence += 10;
        else confidence -= 5;

        // Clamp between 50-95
        return Math.max(50, Math.min(95, confidence));
    }
}