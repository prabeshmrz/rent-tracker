package com.renttracker.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "tenants")
public class Tenant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String email;

    private String phone;

    @Column(name = "rent_start_date", nullable = false)
    private LocalDate rentStartDate;

    @Column(name = "rent_end_date")
    private LocalDate rentEndDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TenantStatus status = TenantStatus.ACTIVE;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    public Tenant() {}

    public Tenant(String name, String email, String phone, LocalDate rentStartDate, LocalDate rentEndDate, TenantStatus status, Room room) {
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.rentStartDate = rentStartDate;
        this.rentEndDate = rentEndDate;
        this.status = status;
        this.room = room;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public LocalDate getRentStartDate() { return rentStartDate; }
    public void setRentStartDate(LocalDate rentStartDate) { this.rentStartDate = rentStartDate; }
    public LocalDate getRentEndDate() { return rentEndDate; }
    public void setRentEndDate(LocalDate rentEndDate) { this.rentEndDate = rentEndDate; }
    public TenantStatus getStatus() { return status; }
    public void setStatus(TenantStatus status) { this.status = status; }
    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }

    public static TenantBuilder builder() {
        return new TenantBuilder();
    }

    public static class TenantBuilder {
        private String name;
        private String email;
        private String phone;
        private LocalDate rentStartDate;
        private LocalDate rentEndDate;
        private TenantStatus status = TenantStatus.ACTIVE;
        private Room room;

        public TenantBuilder name(String name) { this.name = name; return this; }
        public TenantBuilder email(String email) { this.email = email; return this; }
        public TenantBuilder phone(String phone) { this.phone = phone; return this; }
        public TenantBuilder rentStartDate(LocalDate rentStartDate) { this.rentStartDate = rentStartDate; return this; }
        public TenantBuilder rentEndDate(LocalDate rentEndDate) { this.rentEndDate = rentEndDate; return this; }
        public TenantBuilder status(TenantStatus status) { this.status = status; return this; }
        public TenantBuilder room(Room room) { this.room = room; return this; }
        public Tenant build() {
            return new Tenant(name, email, phone, rentStartDate, rentEndDate, status, room);
        }
    }
}
