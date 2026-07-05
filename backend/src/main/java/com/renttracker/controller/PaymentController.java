package com.renttracker.controller;

import com.renttracker.dto.DashboardSummary;
import com.renttracker.dto.PaymentRequest;
import com.renttracker.model.PaymentAllocation;
import com.renttracker.model.PaymentTransaction;
import com.renttracker.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public ResponseEntity<List<PaymentTransaction>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<List<PaymentTransaction>> getPaymentsByTenantId(@PathVariable Long tenantId) {
        return ResponseEntity.ok(paymentService.getPaymentsByTenantId(tenantId));
    }

    @GetMapping("/{id}/allocations")
    public ResponseEntity<List<PaymentAllocation>> getAllocationsByTransactionId(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.getAllocationsByTransactionId(id));
    }

    @PostMapping
    public ResponseEntity<?> recordPayment(@Valid @RequestBody PaymentRequest request) {
        try {
            PaymentTransaction transaction = paymentService.recordPayment(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(transaction);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/dashboard-summary")
    public ResponseEntity<DashboardSummary> getDashboardSummary() {
        return ResponseEntity.ok(paymentService.getDashboardSummary());
    }
}
