package com.renttracker.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "payment_allocations")
public class PaymentAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "payment_transaction_id", nullable = false)
    private PaymentTransaction paymentTransaction;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "rent_period_id", nullable = false)
    private RentPeriod rentPeriod;

    @Column(name = "allocated_amount", nullable = false)
    private BigDecimal allocatedAmount;

    public PaymentAllocation() {}

    public PaymentAllocation(PaymentTransaction paymentTransaction, RentPeriod rentPeriod, BigDecimal allocatedAmount) {
        this.paymentTransaction = paymentTransaction;
        this.rentPeriod = rentPeriod;
        this.allocatedAmount = allocatedAmount;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public PaymentTransaction getPaymentTransaction() { return paymentTransaction; }
    public void setPaymentTransaction(PaymentTransaction paymentTransaction) { this.paymentTransaction = paymentTransaction; }
    public RentPeriod getRentPeriod() { return rentPeriod; }
    public void setRentPeriod(RentPeriod rentPeriod) { this.rentPeriod = rentPeriod; }
    public BigDecimal getAllocatedAmount() { return allocatedAmount; }
    public void setAllocatedAmount(BigDecimal allocatedAmount) { this.allocatedAmount = allocatedAmount; }

    public static PaymentAllocationBuilder builder() {
        return new PaymentAllocationBuilder();
    }

    public static class PaymentAllocationBuilder {
        private PaymentTransaction paymentTransaction;
        private RentPeriod rentPeriod;
        private BigDecimal allocatedAmount;

        public PaymentAllocationBuilder paymentTransaction(PaymentTransaction paymentTransaction) { this.paymentTransaction = paymentTransaction; return this; }
        public PaymentAllocationBuilder rentPeriod(RentPeriod rentPeriod) { this.rentPeriod = rentPeriod; return this; }
        public PaymentAllocationBuilder allocatedAmount(BigDecimal allocatedAmount) { this.allocatedAmount = allocatedAmount; return this; }
        public PaymentAllocation build() {
            return new PaymentAllocation(paymentTransaction, rentPeriod, allocatedAmount);
        }
    }
}
