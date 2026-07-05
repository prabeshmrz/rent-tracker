package com.renttracker.dto;

import com.renttracker.model.AllocationMode;
import com.renttracker.model.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class PaymentRequest {

    @NotNull(message = "Tenant ID is required")
    private Long tenantId;

    @NotNull(message = "Payment amount is required")
    @Min(value = 0, message = "Payment amount must be greater than or equal to 0")
    private BigDecimal amount;

    private LocalDateTime paymentDate;

    private PaymentMethod paymentMethod;

    private String remarks;

    private AllocationMode allocationMode = AllocationMode.CHRONOLOGICAL;

    @Valid
    private List<ManualAllocationRequest> manualAllocations;

    public PaymentRequest() {}

    public PaymentRequest(Long tenantId, BigDecimal amount, LocalDateTime paymentDate, PaymentMethod paymentMethod, String remarks, AllocationMode allocationMode, List<ManualAllocationRequest> manualAllocations) {
        this.tenantId = tenantId;
        this.amount = amount;
        this.paymentDate = paymentDate;
        this.paymentMethod = paymentMethod;
        this.remarks = remarks;
        this.allocationMode = allocationMode != null ? allocationMode : AllocationMode.CHRONOLOGICAL;
        this.manualAllocations = manualAllocations;
    }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public LocalDateTime getPaymentDate() { return paymentDate; }
    public void setPaymentDate(LocalDateTime paymentDate) { this.paymentDate = paymentDate; }
    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public AllocationMode getAllocationMode() { return allocationMode; }
    public void setAllocationMode(AllocationMode allocationMode) { this.allocationMode = allocationMode; }
    public List<ManualAllocationRequest> getManualAllocations() { return manualAllocations; }
    public void setManualAllocations(List<ManualAllocationRequest> manualAllocations) { this.manualAllocations = manualAllocations; }
}
