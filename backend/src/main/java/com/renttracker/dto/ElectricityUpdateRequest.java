package com.renttracker.dto;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class ElectricityUpdateRequest {

    @NotNull(message = "Current units reading is required")
    private Double currentUnits;

    @NotNull(message = "Electricity rate is required")
    private BigDecimal rate;

    private Double previousUnits; // Optional, defaults to last month's units if not supplied

    public ElectricityUpdateRequest() {}

    public ElectricityUpdateRequest(Double currentUnits, BigDecimal rate, Double previousUnits) {
        this.currentUnits = currentUnits;
        this.rate = rate;
        this.previousUnits = previousUnits;
    }

    public Double getCurrentUnits() { return currentUnits; }
    public void setCurrentUnits(Double currentUnits) { this.currentUnits = currentUnits; }

    public BigDecimal getRate() { return rate; }
    public void setRate(BigDecimal rate) { this.rate = rate; }

    public Double getPreviousUnits() { return previousUnits; }
    public void setPreviousUnits(Double previousUnits) { this.previousUnits = previousUnits; }
}
