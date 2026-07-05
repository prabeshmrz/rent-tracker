package com.renttracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class TenantRequest {

    @NotBlank(message = "Tenant name is required")
    private String name;

    private String email;

    private String phone;

    @NotNull(message = "Rent start date is required")
    private LocalDate rentStartDate;

    @NotNull(message = "Room ID is required")
    private Long roomId;

    public TenantRequest() {}

    public TenantRequest(String name, String email, String phone, LocalDate rentStartDate, Long roomId) {
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.rentStartDate = rentStartDate;
        this.roomId = roomId;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public LocalDate getRentStartDate() { return rentStartDate; }
    public void setRentStartDate(LocalDate rentStartDate) { this.rentStartDate = rentStartDate; }
    public Long getRoomId() { return roomId; }
    public void setRoomId(Long roomId) { this.roomId = roomId; }
}
