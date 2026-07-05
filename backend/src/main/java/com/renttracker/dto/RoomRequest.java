package com.renttracker.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class RoomRequest {

    @NotNull(message = "Floor number is required")
    private Integer floorNumber;

    @NotBlank(message = "Room number is required")
    private String roomNumber;

    @NotNull(message = "Base rent is required")
    @Min(value = 0, message = "Base rent must be greater than or equal to 0")
    private BigDecimal baseRent;

    public RoomRequest() {}

    public RoomRequest(Integer floorNumber, String roomNumber, BigDecimal baseRent) {
        this.floorNumber = floorNumber;
        this.roomNumber = roomNumber;
        this.baseRent = baseRent;
    }

    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }
    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
    public BigDecimal getBaseRent() { return baseRent; }
    public void setBaseRent(BigDecimal baseRent) { this.baseRent = baseRent; }
}
