package com.renttracker.service;

import com.renttracker.dto.TenantRequest;
import com.renttracker.model.*;
import com.renttracker.repository.RoomRepository;
import com.renttracker.repository.TenantRepository;
import com.renttracker.repository.RentPeriodRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class TenantService {

    private final TenantRepository tenantRepository;
    private final RoomRepository roomRepository;
    private final RentPeriodRepository rentPeriodRepository;

    public TenantService(TenantRepository tenantRepository,
                         RoomRepository roomRepository,
                         RentPeriodRepository rentPeriodRepository) {
        this.tenantRepository = tenantRepository;
        this.roomRepository = roomRepository;
        this.rentPeriodRepository = rentPeriodRepository;
    }

    @Transactional(readOnly = true)
    public List<Tenant> getAllTenants(TenantStatus status) {
        if (status != null) {
            return tenantRepository.findByStatus(status);
        }
        return tenantRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Tenant getTenantById(Long id) {
        return tenantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found with ID: " + id));
    }

    @Transactional
    public Tenant createTenant(TenantRequest request) {
        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new IllegalArgumentException("Room not found with ID: " + request.getRoomId()));

        if (room.getStatus() == RoomStatus.OCCUPIED) {
            throw new IllegalArgumentException(String.format("Room %s on Floor %d is already occupied", 
                    room.getRoomNumber(), room.getFloorNumber()));
        }

        Tenant tenant = Tenant.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .rentStartDate(request.getRentStartDate())
                .status(TenantStatus.ACTIVE)
                .room(room)
                .build();

        tenant = tenantRepository.save(tenant);

        // Update Room Status
        room.setStatus(RoomStatus.OCCUPIED);
        roomRepository.save(room);

        // Generate Rent Periods from rent start date to current month
        generateRentPeriodsForTenant(tenant);

        return tenant;
    }

    @Transactional
    public Tenant markTenantAsLeft(Long id) {
        Tenant tenant = getTenantById(id);
        if (tenant.getStatus() == TenantStatus.LEFT) {
            throw new IllegalArgumentException("Tenant has already left");
        }

        tenant.setStatus(TenantStatus.LEFT);
        tenant.setRentEndDate(LocalDate.now());
        tenantRepository.save(tenant);

        // Make Room Vacant
        Room room = tenant.getRoom();
        room.setStatus(RoomStatus.VACANT);
        roomRepository.save(room);

        return tenant;
    }

    @Transactional
    public void generateRentPeriodsForTenant(Tenant tenant) {
        if (tenant.getStatus() == TenantStatus.LEFT) {
            return;
        }

        LocalDate start = tenant.getRentStartDate();
        LocalDate end = LocalDate.now();
        YearMonth startYM = YearMonth.from(start);
        YearMonth endYM = YearMonth.from(end);

        while (!startYM.isAfter(endYM)) {
            String periodStr = startYM.toString();
            if (!rentPeriodRepository.existsByTenantIdAndPeriod(tenant.getId(), periodStr)) {
                RentPeriod period = RentPeriod.builder()
                        .tenant(tenant)
                        .room(tenant.getRoom())
                        .period(periodStr)
                        .rentDue(tenant.getRoom().getBaseRent())
                        .amountPaid(BigDecimal.ZERO)
                        .balanceDue(tenant.getRoom().getBaseRent())
                        .status(RentPeriodStatus.UNPAID)
                        .build();
                rentPeriodRepository.save(period);
            }
            startYM = startYM.plusMonths(1);
        }
    }

    @Transactional
    public void generateRentPeriodsForAllActiveTenants() {
        List<Tenant> activeTenants = tenantRepository.findByStatus(TenantStatus.ACTIVE);
        for (Tenant tenant : activeTenants) {
            generateRentPeriodsForTenant(tenant);
        }
    }
}
