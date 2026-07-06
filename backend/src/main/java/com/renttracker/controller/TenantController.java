package com.renttracker.controller;

import com.renttracker.dto.TenantRequest;
import com.renttracker.model.RentPeriod;
import com.renttracker.model.Tenant;
import com.renttracker.model.TenantStatus;
import com.renttracker.repository.RentPeriodRepository;
import com.renttracker.service.TenantService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tenants")
public class TenantController {

    private final TenantService tenantService;
    private final RentPeriodRepository rentPeriodRepository;

    public TenantController(TenantService tenantService, RentPeriodRepository rentPeriodRepository) {
        this.tenantService = tenantService;
        this.rentPeriodRepository = rentPeriodRepository;
    }

    @GetMapping
    public ResponseEntity<List<Tenant>> getAllTenants(@RequestParam(required = false) TenantStatus status) {
        return ResponseEntity.ok(tenantService.getAllTenants(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tenant> getTenantById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(tenantService.getTenantById(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<?> createTenant(@Valid @RequestBody TenantRequest request) {
        try {
            Tenant created = tenantService.createTenant(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}/left")
    public ResponseEntity<?> markTenantAsLeft(@PathVariable Long id) {
        try {
            Tenant updated = tenantService.markTenantAsLeft(id);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{id}/rent-periods")
    public ResponseEntity<List<RentPeriod>> getTenantRentPeriods(@PathVariable Long id) {
        return ResponseEntity.ok(rentPeriodRepository.findByTenantIdOrderByPeriodDesc(id));
    }

    @PostMapping("/trigger-billing")
    public ResponseEntity<String> triggerBilling() {
        tenantService.generateRentPeriodsForAllActiveTenants();
        return ResponseEntity.ok("Billing periods generated successfully for all active tenants");
    }

    @PutMapping("/rent-period/{periodId}/electricity")
    public ResponseEntity<?> updateElectricity(@PathVariable Long periodId, @Valid @RequestBody com.renttracker.dto.ElectricityUpdateRequest request) {
        try {
            RentPeriod updated = tenantService.updateElectricityForPeriod(periodId, request);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/rent-period/{periodId}/electricity-suggestion")
    public ResponseEntity<Double> getSuggestedPreviousUnits(@PathVariable Long periodId) {
        try {
            Double suggestion = tenantService.getSuggestedPreviousUnits(periodId);
            return ResponseEntity.ok(suggestion);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
