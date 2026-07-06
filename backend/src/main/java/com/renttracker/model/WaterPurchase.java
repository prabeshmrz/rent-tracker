package com.renttracker.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "water_purchases")
public class WaterPurchase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "purchase_date", nullable = false)
    private LocalDate purchaseDate;

    @Column(nullable = false)
    private BigDecimal cost;

    @Column(nullable = false)
    private Double quantity; // volume in liters or size representation

    @Column(name = "vendor_name")
    private String vendorName;

    private String remarks;

    public WaterPurchase() {}

    public WaterPurchase(LocalDate purchaseDate, BigDecimal cost, Double quantity, String vendorName, String remarks) {
        this.purchaseDate = purchaseDate;
        this.cost = cost;
        this.quantity = quantity;
        this.vendorName = vendorName;
        this.remarks = remarks;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getPurchaseDate() { return purchaseDate; }
    public void setPurchaseDate(LocalDate purchaseDate) { this.purchaseDate = purchaseDate; }

    public BigDecimal getCost() { return cost; }
    public void setCost(BigDecimal cost) { this.cost = cost; }

    public Double getQuantity() { return quantity; }
    public void setQuantity(Double quantity) { this.quantity = quantity; }

    public String getVendorName() { return vendorName; }
    public void setVendorName(String vendorName) { this.vendorName = vendorName; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
