package com.renttracker.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class ManualAllocationRequest {

    @NotNull(message = "Rent Period ID is required")
    private Long rentPeriodId;

    @NotNull(message = "Allocated amount is required")
    @Min(value = 0, message = "Allocated amount must be greater than or equal to 0")
    private BigDecimal amount;

    public ManualAllocationRequest() {}

    public ManualAllocationRequest(Long rentPeriodId, BigDecimal amount) {
        this.rentPeriodId = rentPeriodId;
        this.amount = amount;
    }

    public Long getRentPeriodId() { return rentPeriodId; }
    public void setRentPeriodId(Long rentPeriodId) { this.rentPeriodId = rentPeriodId; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
}
