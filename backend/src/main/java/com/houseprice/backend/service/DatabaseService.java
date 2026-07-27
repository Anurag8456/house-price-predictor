package com.houseprice.backend.service;

import com.houseprice.backend.model.PredictionResult;
import com.houseprice.backend.model.PropertyQuery;
import com.houseprice.backend.repository.PredictionResultRepository;
import com.houseprice.backend.repository.PropertyQueryRepository;
import org.springframework.stereotype.Service;

@Service
public class DatabaseService {

    private final PropertyQueryRepository queryRepository;
    private final PredictionResultRepository resultRepository;

    public DatabaseService(PropertyQueryRepository queryRepository, PredictionResultRepository resultRepository) {
        this.queryRepository = queryRepository;
        this.resultRepository = resultRepository;
    }

    // Step 1: Save the initial inputs to Supabase
    public PropertyQuery saveQuery(Integer sqft, Integer bath, Integer bhk) {
        PropertyQuery query = new PropertyQuery();
        query.setSqft(sqft);
        query.setBath(bath);
        query.setBhk(bhk);

        return queryRepository.save(query);
    }

    // Step 2: Save the XGBoost prediction and AI Report
    public PredictionResult saveResult(PropertyQuery savedQuery, Double price, String report) {
        PredictionResult result = new PredictionResult();
        result.setPropertyQuery(savedQuery);
        result.setPredictedPrice(price);
        result.setAiReport(report);

        return resultRepository.save(result);
    }
}