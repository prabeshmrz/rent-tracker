package com.renttracker.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "water_distributions")
public class WaterDistribution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(name = "distribution_date", nullable = false)
    private LocalDate distributionDate;

    @Column(name = "vessel_size", nullable = false)
    private String vesselSize; // e.g. "Jar 20L", "Drum 100L", "Tank 500L", etc.

    @Column(nullable = false)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "total_cost", nullable = false)
    private BigDecimal totalCost;

    private String remarks;

    public WaterDistribution() {}

    public WaterDistribution(Tenant tenant, LocalDate distributionDate, String vesselSize, BigDecimal price, Integer quantity, BigDecimal totalCost, String remarks) {
        this.tenant = tenant;
        this.distributionDate = distributionDate;
        this.vesselSize = vesselSize;
        this.price = price;
        this.quantity = quantity;
        this.totalCost = totalCost;
        this.remarks = remarks;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Tenant getTenant() { return tenant; }
    public void setTenant(Tenant tenant) { this.tenant = tenant; }

    public LocalDate getDistributionDate() { return distributionDate; }
    public void setDistributionDate(LocalDate distributionDate) { this.distributionDate = distributionDate; }

    public String getVesselSize() { return vesselSize; }
    public void setVesselSize(String vesselSize) { this.vesselSize = vesselSize; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getTotalCost() { return totalCost; }
    public void setTotalCost(BigDecimal totalCost) { this.totalCost = totalCost; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
