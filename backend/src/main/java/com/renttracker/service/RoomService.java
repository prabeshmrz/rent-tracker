package com.renttracker.service;

import com.renttracker.dto.RoomRequest;
import com.renttracker.model.Room;
import com.renttracker.model.RoomStatus;
import com.renttracker.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    @Transactional(readOnly = true)
    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Room getRoomById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Room not found with ID: " + id));
    }

    @Transactional
    public Room createRoom(RoomRequest request) {
        if (roomRepository.existsByFloorNumberAndRoomNumber(request.getFloorNumber(), request.getRoomNumber())) {
            throw new IllegalArgumentException(String.format("Room %s on floor %d already exists", 
                    request.getRoomNumber(), request.getFloorNumber()));
        }

        Room room = Room.builder()
                .floorNumber(request.getFloorNumber())
                .roomNumber(request.getRoomNumber())
                .baseRent(request.getBaseRent())
                .status(RoomStatus.VACANT)
                .build();

        return roomRepository.save(room);
    }

    @Transactional
    public Room updateRoom(Long id, RoomRequest request) {
        Room room = getRoomById(id);

        // If floor number or room number is changed, check if new combination already exists
        if (!room.getFloorNumber().equals(request.getFloorNumber()) || 
            !room.getRoomNumber().equals(request.getRoomNumber())) {
            if (roomRepository.existsByFloorNumberAndRoomNumber(request.getFloorNumber(), request.getRoomNumber())) {
                throw new IllegalArgumentException(String.format("Room %s on floor %d already exists", 
                        request.getRoomNumber(), request.getFloorNumber()));
            }
        }

        room.setFloorNumber(request.getFloorNumber());
        room.setRoomNumber(request.getRoomNumber());
        room.setBaseRent(request.getBaseRent());

        return roomRepository.save(room);
    }
}
