package com.renttracker.dto;

import java.math.BigDecimal;

public class DashboardSummary {
    private long totalRooms;
    private long occupiedRooms;
    private long vacantRooms;
    private long activeTenants;
    private BigDecimal totalOutstandingDues;
    private BigDecimal monthlyCollection;

    public DashboardSummary() {}

    public DashboardSummary(long totalRooms, long occupiedRooms, long vacantRooms, long activeTenants, BigDecimal totalOutstandingDues, BigDecimal monthlyCollection) {
        this.totalRooms = totalRooms;
        this.occupiedRooms = occupiedRooms;
        this.vacantRooms = vacantRooms;
        this.activeTenants = activeTenants;
        this.totalOutstandingDues = totalOutstandingDues;
        this.monthlyCollection = monthlyCollection;
    }

    public long getTotalRooms() { return totalRooms; }
    public void setTotalRooms(long totalRooms) { this.totalRooms = totalRooms; }
    public long getOccupiedRooms() { return occupiedRooms; }
    public void setOccupiedRooms(long occupiedRooms) { this.occupiedRooms = occupiedRooms; }
    public long getVacantRooms() { return vacantRooms; }
    public void setVacantRooms(long vacantRooms) { this.vacantRooms = vacantRooms; }
    public long getActiveTenants() { return activeTenants; }
    public void setActiveTenants(long activeTenants) { this.activeTenants = activeTenants; }
    public BigDecimal getTotalOutstandingDues() { return totalOutstandingDues; }
    public void setTotalOutstandingDues(BigDecimal totalOutstandingDues) { this.totalOutstandingDues = totalOutstandingDues; }
    public BigDecimal getMonthlyCollection() { return monthlyCollection; }
    public void setMonthlyCollection(BigDecimal monthlyCollection) { this.monthlyCollection = monthlyCollection; }

    public static DashboardSummaryBuilder builder() {
        return new DashboardSummaryBuilder();
    }

    public static class DashboardSummaryBuilder {
        private long totalRooms;
        private long occupiedRooms;
        private long vacantRooms;
        private long activeTenants;
        private BigDecimal totalOutstandingDues;
        private BigDecimal monthlyCollection;

        public DashboardSummaryBuilder totalRooms(long totalRooms) { this.totalRooms = totalRooms; return this; }
        public DashboardSummaryBuilder occupiedRooms(long occupiedRooms) { this.occupiedRooms = occupiedRooms; return this; }
        public DashboardSummaryBuilder vacantRooms(long vacantRooms) { this.vacantRooms = vacantRooms; return this; }
        public DashboardSummaryBuilder activeTenants(long activeTenants) { this.activeTenants = activeTenants; return this; }
        public DashboardSummaryBuilder totalOutstandingDues(BigDecimal totalOutstandingDues) { this.totalOutstandingDues = totalOutstandingDues; return this; }
        public DashboardSummaryBuilder monthlyCollection(BigDecimal monthlyCollection) { this.monthlyCollection = monthlyCollection; return this; }
        public DashboardSummary build() {
            return new DashboardSummary(totalRooms, occupiedRooms, vacantRooms, activeTenants, totalOutstandingDues, monthlyCollection);
        }
    }
}
