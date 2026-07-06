package com.renttracker.controller;

import com.renttracker.model.WaterDistribution;
import com.renttracker.model.WaterPurchase;
import com.renttracker.service.WaterService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/water")
public class WaterController {

    private final WaterService waterService;

    public WaterController(WaterService waterService) {
        this.waterService = waterService;
    }

    // Purchases
    @GetMapping("/purchases")
    public ResponseEntity<List<WaterPurchase>> getAllPurchases() {
        return ResponseEntity.ok(waterService.getAllPurchases());
    }

    @PostMapping("/purchases")
    public ResponseEntity<?> recordPurchase(@RequestBody WaterPurchase purchase) {
        try {
            WaterPurchase created = waterService.recordPurchase(purchase);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/purchases/{id}")
    public ResponseEntity<?> deletePurchase(@PathVariable Long id) {
        try {
            waterService.deletePurchase(id);
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Distributions
    @GetMapping("/distributions")
    public ResponseEntity<List<WaterDistribution>> getAllDistributions() {
        return ResponseEntity.ok(waterService.getAllDistributions());
    }

    @GetMapping("/distributions/tenant/{tenantId}")
    public ResponseEntity<List<WaterDistribution>> getDistributionsByTenant(@PathVariable Long tenantId) {
        return ResponseEntity.ok(waterService.getDistributionsByTenant(tenantId));
    }

    @PostMapping("/distributions")
    public ResponseEntity<?> recordDistribution(@RequestBody WaterDistribution distribution) {
        try {
            WaterDistribution created = waterService.recordDistribution(distribution);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/distributions/{id}")
    public ResponseEntity<?> deleteDistribution(@PathVariable Long id) {
        try {
            waterService.deleteDistribution(id);
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
