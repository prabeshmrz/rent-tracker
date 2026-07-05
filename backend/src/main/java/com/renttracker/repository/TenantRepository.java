package com.renttracker.repository;

import com.renttracker.model.Tenant;
import com.renttracker.model.TenantStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, Long> {
    List<Tenant> findByStatus(TenantStatus status);
    Optional<Tenant> findByRoomIdAndStatus(Long roomId, TenantStatus status);
}
