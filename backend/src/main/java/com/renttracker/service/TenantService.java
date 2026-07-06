package com.renttracker.service;

import com.renttracker.dto.TenantRequest;
import com.renttracker.dto.ElectricityUpdateRequest;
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
                        .roomRent(tenant.getRoom().getBaseRent())
                        .amountPaid(BigDecimal.ZERO)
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

    @Transactional
    public RentPeriod updateElectricityForPeriod(Long periodId, ElectricityUpdateRequest request) {
        RentPeriod period = rentPeriodRepository.findById(periodId)
                .orElseThrow(() -> new IllegalArgumentException("Rent period not found with ID: " + periodId));

        Double current = request.getCurrentUnits();
        BigDecimal rate = request.getRate();
        Double previous = request.getPreviousUnits();

        if (previous == null) {
            // Find previous month's units
            YearMonth currentYM = YearMonth.parse(period.getPeriod());
            String previousPeriodStr = currentYM.minusMonths(1).toString();
            
            // Check if there is a RentPeriod for previous month
            RentPeriod previousPeriod = rentPeriodRepository.findByTenantIdAndPeriod(period.getTenant().getId(), previousPeriodStr).orElse(null);
            if (previousPeriod != null && previousPeriod.getElectricityUnits() != null) {
                previous = previousPeriod.getElectricityUnits();
            } else {
                previous = 0.0;
            }
        }

        double unitsUsed = Math.max(0.0, current - previous);
        BigDecimal charge = BigDecimal.valueOf(unitsUsed).multiply(rate);

        period.setElectricityUnits(current);
        period.setElectricityRate(rate);
        period.setElectricityDue(charge);
        
        RentPeriod savedPeriod = rentPeriodRepository.save(period);

        // Cascade recalculation to next month(s) if they already have readings
        cascadeElectricityRecalculation(period.getTenant().getId(), period.getPeriod());

        return savedPeriod;
    }

    @Transactional(readOnly = true)
    public Double getSuggestedPreviousUnits(Long periodId) {
        RentPeriod period = rentPeriodRepository.findById(periodId)
                .orElseThrow(() -> new IllegalArgumentException("Rent period not found with ID: " + periodId));
        
        YearMonth currentYM = YearMonth.parse(period.getPeriod());
        String previousPeriodStr = currentYM.minusMonths(1).toString();
        
        return rentPeriodRepository.findByTenantIdAndPeriod(period.getTenant().getId(), previousPeriodStr)
                .map(p -> p.getElectricityUnits() != null ? p.getElectricityUnits() : 0.0)
                .orElse(0.0);
    }

    private void cascadeElectricityRecalculation(Long tenantId, String startPeriodStr) {
        YearMonth currentYM = YearMonth.parse(startPeriodStr);
        double previousUnits = rentPeriodRepository.findByTenantIdAndPeriod(tenantId, startPeriodStr)
                .map(p -> p.getElectricityUnits() != null ? p.getElectricityUnits() : 0.0)
                .orElse(0.0);

        YearMonth nextYM = currentYM.plusMonths(1);
        while (true) {
            RentPeriod nextPeriod = rentPeriodRepository.findByTenantIdAndPeriod(tenantId, nextYM.toString()).orElse(null);
            if (nextPeriod == null || nextPeriod.getElectricityUnits() == null) {
                break;
            }
            
            double currentUnits = nextPeriod.getElectricityUnits();
            double unitsUsed = Math.max(0.0, currentUnits - previousUnits);
            BigDecimal charge = BigDecimal.valueOf(unitsUsed).multiply(nextPeriod.getElectricityRate() != null ? nextPeriod.getElectricityRate() : BigDecimal.valueOf(10));
            
            nextPeriod.setElectricityDue(charge);
            rentPeriodRepository.save(nextPeriod);
            
            previousUnits = currentUnits;
            nextYM = nextYM.plusMonths(1);
        }
    }
}
