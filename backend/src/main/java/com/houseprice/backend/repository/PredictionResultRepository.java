package com.houseprice.backend.repository;

import com.houseprice.backend.model.PredictionResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PredictionResultRepository extends JpaRepository<PredictionResult, Long> {
}