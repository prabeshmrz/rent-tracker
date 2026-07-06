package com.renttracker.repository;

import com.renttracker.model.WaterDistribution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface WaterDistributionRepository extends JpaRepository<WaterDistribution, Long> {
    List<WaterDistribution> findAllByOrderByDistributionDateDesc();
    List<WaterDistribution> findByTenantIdOrderByDistributionDateDesc(Long tenantId);
    List<WaterDistribution> findByTenantIdAndDistributionDateBetween(Long tenantId, LocalDate start, LocalDate end);
}
