package com.renttracker.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "rent_periods", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"tenant_id", "period"})
})
public class RentPeriod {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @Column(nullable = false)
    private String period; // Format: "YYYY-MM"

    @Column(name = "room_rent", nullable = false, columnDefinition = "NUMERIC(38,2) DEFAULT 0.00")
    private BigDecimal roomRent = BigDecimal.ZERO;

    @Column(name = "electricity_units")
    private Double electricityUnits;

    @Column(name = "electricity_rate")
    private BigDecimal electricityRate;

    @Column(name = "electricity_due", nullable = false, columnDefinition = "NUMERIC(38,2) DEFAULT 0.00")
    private BigDecimal electricityDue = BigDecimal.ZERO;

    @Column(name = "water_due", nullable = false, columnDefinition = "NUMERIC(38,2) DEFAULT 0.00")
    private BigDecimal waterDue = BigDecimal.ZERO;

    @Column(name = "rent_due", nullable = false)
    private BigDecimal rentDue = BigDecimal.ZERO;

    @Column(name = "amount_paid", nullable = false)
    private BigDecimal amountPaid = BigDecimal.ZERO;

    @Column(name = "balance_due", nullable = false)
    private BigDecimal balanceDue = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RentPeriodStatus status = RentPeriodStatus.UNPAID;

    public RentPeriod() {}

    public RentPeriod(Tenant tenant, Room room, String period, BigDecimal roomRent, Double electricityUnits, BigDecimal electricityRate, BigDecimal electricityDue, BigDecimal waterDue, BigDecimal rentDue, BigDecimal amountPaid, BigDecimal balanceDue, RentPeriodStatus status) {
        this.tenant = tenant;
        this.room = room;
        this.period = period;
        this.roomRent = roomRent != null ? roomRent : (room != null ? room.getBaseRent() : BigDecimal.ZERO);
        this.electricityUnits = electricityUnits;
        this.electricityRate = electricityRate;
        this.electricityDue = electricityDue != null ? electricityDue : BigDecimal.ZERO;
        this.waterDue = waterDue != null ? waterDue : BigDecimal.ZERO;
        this.amountPaid = amountPaid != null ? amountPaid : BigDecimal.ZERO;
        
        if (rentDue != null) {
            this.rentDue = rentDue;
        } else {
            this.rentDue = this.roomRent.add(this.electricityDue).add(this.waterDue);
        }
        
        if (balanceDue != null) {
            this.balanceDue = balanceDue;
        } else {
            this.balanceDue = this.rentDue.subtract(this.amountPaid);
        }
        
        this.status = status != null ? status : RentPeriodStatus.UNPAID;
        recalculateRentDue();
    }

    public void recalculateRentDue() {
        if (this.roomRent == null || this.roomRent.compareTo(BigDecimal.ZERO) == 0) {
            if (this.room != null) {
                this.roomRent = this.room.getBaseRent();
            } else if (this.rentDue != null) {
                this.roomRent = this.rentDue.subtract(this.electricityDue != null ? this.electricityDue : BigDecimal.ZERO)
                                            .subtract(this.waterDue != null ? this.waterDue : BigDecimal.ZERO);
            } else {
                this.roomRent = BigDecimal.ZERO;
            }
        }
        BigDecimal elec = this.electricityDue != null ? this.electricityDue : BigDecimal.ZERO;
        BigDecimal wat = this.waterDue != null ? this.waterDue : BigDecimal.ZERO;
        this.rentDue = this.roomRent.add(elec).add(wat);
        this.balanceDue = this.rentDue.subtract(this.amountPaid != null ? this.amountPaid : BigDecimal.ZERO);
        
        if (this.balanceDue.compareTo(BigDecimal.ZERO) <= 0) {
            this.status = RentPeriodStatus.PAID;
            this.balanceDue = BigDecimal.ZERO;
        } else if (this.amountPaid != null && this.amountPaid.compareTo(BigDecimal.ZERO) > 0) {
            this.status = RentPeriodStatus.PARTIALLY_PAID;
        } else {
            this.status = RentPeriodStatus.UNPAID;
        }
    }

    public void pay(BigDecimal amount) {
        this.amountPaid = this.amountPaid.add(amount);
        recalculateRentDue();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Tenant getTenant() { return tenant; }
    public void setTenant(Tenant tenant) { this.tenant = tenant; }
    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }
    public String getPeriod() { return period; }
    public void setPeriod(String period) { this.period = period; }
    
    public BigDecimal getRoomRent() { 
        if (roomRent == null || roomRent.compareTo(BigDecimal.ZERO) == 0) {
            return room != null ? room.getBaseRent() : BigDecimal.ZERO;
        }
        return roomRent; 
    }
    public void setRoomRent(BigDecimal roomRent) { this.roomRent = roomRent; recalculateRentDue(); }
    
    public Double getElectricityUnits() { return electricityUnits; }
    public void setElectricityUnits(Double electricityUnits) { this.electricityUnits = electricityUnits; }
    
    public BigDecimal getElectricityRate() { return electricityRate; }
    public void setElectricityRate(BigDecimal electricityRate) { this.electricityRate = electricityRate; }
    
    public BigDecimal getElectricityDue() { return electricityDue; }
    public void setElectricityDue(BigDecimal electricityDue) { this.electricityDue = electricityDue; recalculateRentDue(); }
    
    public BigDecimal getWaterDue() { return waterDue; }
    public void setWaterDue(BigDecimal waterDue) { this.waterDue = waterDue; recalculateRentDue(); }

    public BigDecimal getRentDue() { return rentDue; }
    public void setRentDue(BigDecimal rentDue) { this.rentDue = rentDue; }
    public BigDecimal getAmountPaid() { return amountPaid; }
    public void setAmountPaid(BigDecimal amountPaid) { this.amountPaid = amountPaid; recalculateRentDue(); }
    public BigDecimal getBalanceDue() { return balanceDue; }
    public void setBalanceDue(BigDecimal balanceDue) { this.balanceDue = balanceDue; }
    public RentPeriodStatus getStatus() { return status; }
    public void setStatus(RentPeriodStatus status) { this.status = status; }

    public static RentPeriodBuilder builder() {
        return new RentPeriodBuilder();
    }

    public static class RentPeriodBuilder {
        private Tenant tenant;
        private Room room;
        private String period;
        private BigDecimal roomRent;
        private Double electricityUnits;
        private BigDecimal electricityRate;
        private BigDecimal electricityDue = BigDecimal.ZERO;
        private BigDecimal waterDue = BigDecimal.ZERO;
        private BigDecimal rentDue;
        private BigDecimal amountPaid = BigDecimal.ZERO;
        private BigDecimal balanceDue;
        private RentPeriodStatus status = RentPeriodStatus.UNPAID;

        public RentPeriodBuilder tenant(Tenant tenant) { this.tenant = tenant; return this; }
        public RentPeriodBuilder room(Room room) { this.room = room; return this; }
        public RentPeriodBuilder period(String period) { this.period = period; return this; }
        public RentPeriodBuilder roomRent(BigDecimal roomRent) { this.roomRent = roomRent; return this; }
        public RentPeriodBuilder electricityUnits(Double electricityUnits) { this.electricityUnits = electricityUnits; return this; }
        public RentPeriodBuilder electricityRate(BigDecimal electricityRate) { this.electricityRate = electricityRate; return this; }
        public RentPeriodBuilder electricityDue(BigDecimal electricityDue) { this.electricityDue = electricityDue; return this; }
        public RentPeriodBuilder waterDue(BigDecimal waterDue) { this.waterDue = waterDue; return this; }
        public RentPeriodBuilder rentDue(BigDecimal rentDue) { this.rentDue = rentDue; return this; }
        public RentPeriodBuilder amountPaid(BigDecimal amountPaid) { this.amountPaid = amountPaid; return this; }
        public RentPeriodBuilder balanceDue(BigDecimal balanceDue) { this.balanceDue = balanceDue; return this; }
        public RentPeriodBuilder status(RentPeriodStatus status) { this.status = status; return this; }
        public RentPeriod build() {
            return new RentPeriod(tenant, room, period, roomRent, electricityUnits, electricityRate, electricityDue, waterDue, rentDue, amountPaid, balanceDue, status);
        }
    }
}
