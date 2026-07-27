package com.houseprice.backend.repository;

import com.houseprice.backend.model.PropertyQuery;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PropertyQueryRepository extends JpaRepository<PropertyQuery, Long> {
}