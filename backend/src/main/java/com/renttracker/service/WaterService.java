package com.renttracker.service;

import com.renttracker.model.*;
import com.renttracker.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class WaterService {

    private final WaterPurchaseRepository waterPurchaseRepository;
    private final WaterDistributionRepository waterDistributionRepository;
    private final RentPeriodRepository rentPeriodRepository;
    private final TenantRepository tenantRepository;

    public WaterService(WaterPurchaseRepository waterPurchaseRepository,
                        WaterDistributionRepository waterDistributionRepository,
                        RentPeriodRepository rentPeriodRepository,
                        TenantRepository tenantRepository) {
        this.waterPurchaseRepository = waterPurchaseRepository;
        this.waterDistributionRepository = waterDistributionRepository;
        this.rentPeriodRepository = rentPeriodRepository;
        this.tenantRepository = tenantRepository;
    }

    @Transactional(readOnly = true)
    public List<WaterPurchase> getAllPurchases() {
        return waterPurchaseRepository.findAllByOrderByPurchaseDateDesc();
    }

    @Transactional
    public WaterPurchase recordPurchase(WaterPurchase purchase) {
        if (purchase.getPurchaseDate() == null) {
            purchase.setPurchaseDate(LocalDate.now());
        }
        if (purchase.getCost() == null || purchase.getCost().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Cost cannot be negative");
        }
        if (purchase.getQuantity() == null || purchase.getQuantity() < 0) {
            throw new IllegalArgumentException("Quantity cannot be negative");
        }
        return waterPurchaseRepository.save(purchase);
    }

    @Transactional
    public void deletePurchase(Long id) {
        waterPurchaseRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<WaterDistribution> getAllDistributions() {
        return waterDistributionRepository.findAllByOrderByDistributionDateDesc();
    }

    @Transactional(readOnly = true)
    public List<WaterDistribution> getDistributionsByTenant(Long tenantId) {
        return waterDistributionRepository.findByTenantIdOrderByDistributionDateDesc(tenantId);
    }

    @Transactional
    public WaterDistribution recordDistribution(WaterDistribution distribution) {
        Tenant tenant = tenantRepository.findById(distribution.getTenant().getId())
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found with ID: " + distribution.getTenant().getId()));

        if (distribution.getDistributionDate() == null) {
            distribution.setDistributionDate(LocalDate.now());
        }

        if (distribution.getPrice() == null || distribution.getPrice().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Price cannot be negative");
        }

        if (distribution.getQuantity() == null || distribution.getQuantity() <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }

        BigDecimal calculatedTotal = distribution.getPrice().multiply(new BigDecimal(distribution.getQuantity()));
        distribution.setTotalCost(calculatedTotal);
        distribution.setTenant(tenant);

        WaterDistribution saved = waterDistributionRepository.save(distribution);

        // Recalculate waterDue for the corresponding RentPeriod
        updateWaterDueForPeriod(tenant, distribution.getDistributionDate());

        return saved;
    }

    @Transactional
    public void deleteDistribution(Long id) {
        WaterDistribution distribution = waterDistributionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Distribution not found with ID: " + id));
        
        Tenant tenant = distribution.getTenant();
        LocalDate date = distribution.getDistributionDate();
        
        waterDistributionRepository.delete(distribution);

        // Recalculate waterDue for the corresponding RentPeriod
        updateWaterDueForPeriod(tenant, date);
    }

    private void updateWaterDueForPeriod(Tenant tenant, LocalDate date) {
        YearMonth ym = YearMonth.from(date);
        String periodStr = ym.toString();

        // 1. Find or create RentPeriod
        RentPeriod period = rentPeriodRepository.findByTenantIdAndPeriod(tenant.getId(), periodStr)
                .orElseGet(() -> {
                    RentPeriod p = RentPeriod.builder()
                            .tenant(tenant)
                            .room(tenant.getRoom())
                            .period(periodStr)
                            .roomRent(tenant.getRoom().getBaseRent())
                            .amountPaid(BigDecimal.ZERO)
                            .status(RentPeriodStatus.UNPAID)
                            .build();
                    return rentPeriodRepository.save(p);
                });

        // 2. Query all distributions for this tenant in this month
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();
        List<WaterDistribution> distributions = waterDistributionRepository.findByTenantIdAndDistributionDateBetween(tenant.getId(), start, end);

        BigDecimal sumOfWaterCost = distributions.stream()
                .map(WaterDistribution::getTotalCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 3. Update waterDue and save
        period.setWaterDue(sumOfWaterCost);
        rentPeriodRepository.save(period);
    }
}
