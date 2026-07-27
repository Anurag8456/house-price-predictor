package com.houseprice.backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "prediction_results")
public class PredictionResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "query_id")
    private PropertyQuery propertyQuery;

    private Double predictedPrice;

    // FIX: Tells PostgreSQL to store this as unlimited TEXT instead of VARCHAR(255)
    @Column(columnDefinition = "TEXT")
    private String aiReport;
}