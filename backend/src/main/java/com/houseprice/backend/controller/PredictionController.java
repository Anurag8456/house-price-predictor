package com.houseprice.backend.controller;

import com.houseprice.backend.dto.PredictionRequest;
import com.houseprice.backend.dto.PredictionResponse;
import com.houseprice.backend.model.PropertyQuery;
import com.houseprice.backend.service.DatabaseService;
import com.houseprice.backend.service.GeminiService;
import com.houseprice.backend.service.MlEngineClient;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*") // Allows your future React frontend to communicate with this server
public class PredictionController {

    private final DatabaseService databaseService;
    private final MlEngineClient mlEngineClient;
    private final GeminiService geminiService;

    // Injecting all of our services
    public PredictionController(DatabaseService databaseService, MlEngineClient mlEngineClient, GeminiService geminiService) {
        this.databaseService = databaseService;
        this.mlEngineClient = mlEngineClient;
        this.geminiService = geminiService;
    }

    @PostMapping("/predict")
    public PredictionResponse predictHousePrice(@RequestBody PredictionRequest request) {

        System.out.println("--- NEW PREDICTION REQUEST ---");
        System.out.println("1. Saving raw input to Supabase...");
        PropertyQuery savedQuery = databaseService.saveQuery(
                request.getSqft(),
                request.getBath(),
                request.getBhk()
        );

        System.out.println("2. Calling Python XGBoost Engine...");
        Double price = mlEngineClient.getPredictedPrice(
                request.getSqft(),
                request.getBath(),
                request.getBhk()
        );

        System.out.println("3. Python returned price: " + price + ". Calling Gemini AI...");
        String report = geminiService.generateInvestmentReport(
                request.getSqft(),
                request.getBhk(),
                price
        );

        System.out.println("4. Gemini finished. Saving final results to Supabase...");
        databaseService.saveResult(savedQuery, price, report);

        System.out.println("5. Success! Returning payload to terminal.");
        return new PredictionResponse(price, report);
    }
}