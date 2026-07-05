package com.renttracker.repository;

import com.renttracker.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    boolean existsByFloorNumberAndRoomNumber(Integer floorNumber, String roomNumber);
    Optional<Room> findByFloorNumberAndRoomNumber(Integer floorNumber, String roomNumber);
}
