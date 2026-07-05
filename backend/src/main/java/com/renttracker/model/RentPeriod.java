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

    @Column(name = "rent_due", nullable = false)
    private BigDecimal rentDue;

    @Column(name = "amount_paid", nullable = false)
    private BigDecimal amountPaid = BigDecimal.ZERO;

    @Column(name = "balance_due", nullable = false)
    private BigDecimal balanceDue;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RentPeriodStatus status = RentPeriodStatus.UNPAID;

    public RentPeriod() {}

    public RentPeriod(Tenant tenant, Room room, String period, BigDecimal rentDue, BigDecimal amountPaid, BigDecimal balanceDue, RentPeriodStatus status) {
        this.tenant = tenant;
        this.room = room;
        this.period = period;
        this.rentDue = rentDue;
        this.amountPaid = amountPaid != null ? amountPaid : BigDecimal.ZERO;
        this.balanceDue = balanceDue;
        this.status = status != null ? status : RentPeriodStatus.UNPAID;
    }

    public void pay(BigDecimal amount) {
        this.amountPaid = this.amountPaid.add(amount);
        this.balanceDue = this.rentDue.subtract(this.amountPaid);
        if (this.balanceDue.compareTo(BigDecimal.ZERO) <= 0) {
            this.status = RentPeriodStatus.PAID;
            this.balanceDue = BigDecimal.ZERO;
        } else if (this.amountPaid.compareTo(BigDecimal.ZERO) > 0) {
            this.status = RentPeriodStatus.PARTIALLY_PAID;
        } else {
            this.status = RentPeriodStatus.UNPAID;
        }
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
    public BigDecimal getRentDue() { return rentDue; }
    public void setRentDue(BigDecimal rentDue) { this.rentDue = rentDue; }
    public BigDecimal getAmountPaid() { return amountPaid; }
    public void setAmountPaid(BigDecimal amountPaid) { this.amountPaid = amountPaid; }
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
        private BigDecimal rentDue;
        private BigDecimal amountPaid = BigDecimal.ZERO;
        private BigDecimal balanceDue;
        private RentPeriodStatus status = RentPeriodStatus.UNPAID;

        public RentPeriodBuilder tenant(Tenant tenant) { this.tenant = tenant; return this; }
        public RentPeriodBuilder room(Room room) { this.room = room; return this; }
        public RentPeriodBuilder period(String period) { this.period = period; return this; }
        public RentPeriodBuilder rentDue(BigDecimal rentDue) { this.rentDue = rentDue; return this; }
        public RentPeriodBuilder amountPaid(BigDecimal amountPaid) { this.amountPaid = amountPaid; return this; }
        public RentPeriodBuilder balanceDue(BigDecimal balanceDue) { this.balanceDue = balanceDue; return this; }
        public RentPeriodBuilder status(RentPeriodStatus status) { this.status = status; return this; }
        public RentPeriod build() {
            if (balanceDue == null && rentDue != null) {
                balanceDue = rentDue.subtract(amountPaid);
            }
            return new RentPeriod(tenant, room, period, rentDue, amountPaid, balanceDue, status);
        }
    }
}
