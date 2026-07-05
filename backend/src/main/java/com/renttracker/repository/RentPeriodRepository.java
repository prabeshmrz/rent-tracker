package com.renttracker.repository;

import com.renttracker.model.RentPeriod;
import com.renttracker.model.RentPeriodStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RentPeriodRepository extends JpaRepository<RentPeriod, Long> {
    List<RentPeriod> findByTenantIdOrderByPeriodDesc(Long tenantId);
    List<RentPeriod> findByTenantIdAndStatusNotOrderByPeriodAsc(Long tenantId, RentPeriodStatus status);
    List<RentPeriod> findByStatusNotOrderByPeriodDesc(RentPeriodStatus status);
    boolean existsByTenantIdAndPeriod(Long tenantId, String period);
    Optional<RentPeriod> findByTenantIdAndPeriod(Long tenantId, String period);
}
