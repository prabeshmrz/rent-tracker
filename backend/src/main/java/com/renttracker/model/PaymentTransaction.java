package com.renttracker.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_transactions")
public class PaymentTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(name = "payment_date", nullable = false)
    private LocalDateTime paymentDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false)
    private PaymentMethod paymentMethod = PaymentMethod.CASH;

    private String remarks;

    public PaymentTransaction() {}

    public PaymentTransaction(Tenant tenant, BigDecimal amount, LocalDateTime paymentDate, PaymentMethod paymentMethod, String remarks) {
        this.tenant = tenant;
        this.amount = amount;
        this.paymentDate = paymentDate;
        this.paymentMethod = paymentMethod != null ? paymentMethod : PaymentMethod.CASH;
        this.remarks = remarks;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Tenant getTenant() { return tenant; }
    public void setTenant(Tenant tenant) { this.tenant = tenant; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public LocalDateTime getPaymentDate() { return paymentDate; }
    public void setPaymentDate(LocalDateTime paymentDate) { this.paymentDate = paymentDate; }
    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public static PaymentTransactionBuilder builder() {
        return new PaymentTransactionBuilder();
    }

    public static class PaymentTransactionBuilder {
        private Tenant tenant;
        private BigDecimal amount;
        private LocalDateTime paymentDate;
        private PaymentMethod paymentMethod = PaymentMethod.CASH;
        private String remarks;

        public PaymentTransactionBuilder tenant(Tenant tenant) { this.tenant = tenant; return this; }
        public PaymentTransactionBuilder amount(BigDecimal amount) { this.amount = amount; return this; }
        public PaymentTransactionBuilder paymentDate(LocalDateTime paymentDate) { this.paymentDate = paymentDate; return this; }
        public PaymentTransactionBuilder paymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; return this; }
        public PaymentTransactionBuilder remarks(String remarks) { this.remarks = remarks; return this; }
        public PaymentTransaction build() {
            return new PaymentTransaction(tenant, amount, paymentDate, paymentMethod, remarks);
        }
    }
}
