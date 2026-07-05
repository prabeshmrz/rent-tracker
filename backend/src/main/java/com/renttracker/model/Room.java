package com.renttracker.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "rooms", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"floor_number", "room_number"})
})
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "floor_number", nullable = false)
    private Integer floorNumber;

    @Column(name = "room_number", nullable = false)
    private String roomNumber;

    @Column(name = "base_rent", nullable = false)
    private BigDecimal baseRent;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoomStatus status = RoomStatus.VACANT;

    public Room() {}

    public Room(Integer floorNumber, String roomNumber, BigDecimal baseRent, RoomStatus status) {
        this.floorNumber = floorNumber;
        this.roomNumber = roomNumber;
        this.baseRent = baseRent;
        this.status = status;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }
    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
    public BigDecimal getBaseRent() { return baseRent; }
    public void setBaseRent(BigDecimal baseRent) { this.baseRent = baseRent; }
    public RoomStatus getStatus() { return status; }
    public void setStatus(RoomStatus status) { this.status = status; }

    public static RoomBuilder builder() {
        return new RoomBuilder();
    }

    public static class RoomBuilder {
        private Integer floorNumber;
        private String roomNumber;
        private BigDecimal baseRent;
        private RoomStatus status = RoomStatus.VACANT;

        public RoomBuilder floorNumber(Integer floorNumber) { this.floorNumber = floorNumber; return this; }
        public RoomBuilder roomNumber(String roomNumber) { this.roomNumber = roomNumber; return this; }
        public RoomBuilder baseRent(BigDecimal baseRent) { this.baseRent = baseRent; return this; }
        public RoomBuilder status(RoomStatus status) { this.status = status; return this; }
        public Room build() {
            return new Room(floorNumber, roomNumber, baseRent, status);
        }
    }
}
