package com.renttracker.service;

import com.renttracker.dto.DashboardSummary;
import com.renttracker.dto.ManualAllocationRequest;
import com.renttracker.dto.PaymentRequest;
import com.renttracker.model.*;
import com.renttracker.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentTransactionRepository paymentTransactionRepository;
    private final PaymentAllocationRepository paymentAllocationRepository;
    private final RentPeriodRepository rentPeriodRepository;
    private final TenantRepository tenantRepository;
    private final RoomRepository roomRepository;

    public PaymentService(PaymentTransactionRepository paymentTransactionRepository,
                          PaymentAllocationRepository paymentAllocationRepository,
                          RentPeriodRepository rentPeriodRepository,
                          TenantRepository tenantRepository,
                          RoomRepository roomRepository) {
        this.paymentTransactionRepository = paymentTransactionRepository;
        this.paymentAllocationRepository = paymentAllocationRepository;
        this.rentPeriodRepository = rentPeriodRepository;
        this.tenantRepository = tenantRepository;
        this.roomRepository = roomRepository;
    }

    @Transactional(readOnly = true)
    public List<PaymentTransaction> getAllPayments() {
        return paymentTransactionRepository.findAllByOrderByPaymentDateDesc();
    }

    @Transactional(readOnly = true)
    public List<PaymentTransaction> getPaymentsByTenantId(Long tenantId) {
        return paymentTransactionRepository.findByTenantIdOrderByPaymentDateDesc(tenantId);
    }

    @Transactional(readOnly = true)
    public List<PaymentAllocation> getAllocationsByTransactionId(Long transactionId) {
        return paymentAllocationRepository.findByPaymentTransactionId(transactionId);
    }

    @Transactional
    public PaymentTransaction recordPayment(PaymentRequest request) {
        Tenant tenant = tenantRepository.findById(request.getTenantId())
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found with ID: " + request.getTenantId()));

        if (request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero");
        }

        LocalDateTime paymentDate = request.getPaymentDate() != null ? request.getPaymentDate() : LocalDateTime.now();
        PaymentMethod paymentMethod = request.getPaymentMethod() != null ? request.getPaymentMethod() : PaymentMethod.CASH;

        PaymentTransaction transaction = PaymentTransaction.builder()
                .tenant(tenant)
                .amount(request.getAmount())
                .paymentDate(paymentDate)
                .paymentMethod(paymentMethod)
                .remarks(request.getRemarks())
                .build();

        transaction = paymentTransactionRepository.save(transaction);

        if (request.getAllocationMode() == AllocationMode.CHRONOLOGICAL) {
            allocateChronologically(transaction, request.getAmount());
        } else {
            allocateManually(transaction, request.getManualAllocations(), request.getAmount());
        }

        return transaction;
    }

    private void allocateChronologically(PaymentTransaction transaction, BigDecimal amountToAllocate) {
        Tenant tenant = transaction.getTenant();
        BigDecimal remainingAmount = amountToAllocate;

        // 1. Fetch all unpaid/partially paid rent periods, oldest first
        List<RentPeriod> outstandingPeriods = rentPeriodRepository
                .findByTenantIdAndStatusNotOrderByPeriodAsc(tenant.getId(), RentPeriodStatus.PAID);

        for (RentPeriod period : outstandingPeriods) {
            if (remainingAmount.compareTo(BigDecimal.ZERO) <= 0) {
                break;
            }

            BigDecimal balance = period.getBalanceDue();
            BigDecimal allocation = remainingAmount.min(balance);

            period.pay(allocation);
            rentPeriodRepository.save(period);

            PaymentAllocation paymentAllocation = PaymentAllocation.builder()
                    .paymentTransaction(transaction)
                    .rentPeriod(period)
                    .allocatedAmount(allocation)
                    .build();
            paymentAllocationRepository.save(paymentAllocation);

            remainingAmount = remainingAmount.subtract(allocation);
        }

        // 2. If there is still a remaining amount (pre-payment / credit), allocate to future months
        if (remainingAmount.compareTo(BigDecimal.ZERO) > 0 && tenant.getStatus() == TenantStatus.ACTIVE) {
            YearMonth nextYM;
            if (!outstandingPeriods.isEmpty()) {
                // Find latest period in outstanding and add 1 month
                String latestPeriod = outstandingPeriods.get(outstandingPeriods.size() - 1).getPeriod();
                nextYM = YearMonth.parse(latestPeriod).plusMonths(1);
            } else {
                // If there were no outstanding, find latest overall period for tenant, or start from current month
                List<RentPeriod> allPeriods = rentPeriodRepository.findByTenantIdOrderByPeriodDesc(tenant.getId());
                if (!allPeriods.isEmpty()) {
                    nextYM = YearMonth.parse(allPeriods.get(0).getPeriod()).plusMonths(1);
                } else {
                    nextYM = YearMonth.now();
                }
            }

            // Create future periods and allocate remainder
            while (remainingAmount.compareTo(BigDecimal.ZERO) > 0) {
                String periodStr = nextYM.toString();
                BigDecimal baseRent = tenant.getRoom().getBaseRent();

                RentPeriod futurePeriod = rentPeriodRepository.findByTenantIdAndPeriod(tenant.getId(), periodStr)
                        .orElseGet(() -> RentPeriod.builder()
                                .tenant(tenant)
                                .room(tenant.getRoom())
                                .period(periodStr)
                                .rentDue(baseRent)
                                .amountPaid(BigDecimal.ZERO)
                                .balanceDue(baseRent)
                                .status(RentPeriodStatus.UNPAID)
                                .build());

                BigDecimal allocation = remainingAmount.min(futurePeriod.getBalanceDue());
                futurePeriod.pay(allocation);
                rentPeriodRepository.save(futurePeriod);

                PaymentAllocation paymentAllocation = PaymentAllocation.builder()
                        .paymentTransaction(transaction)
                        .rentPeriod(futurePeriod)
                        .allocatedAmount(allocation)
                        .build();
                paymentAllocationRepository.save(paymentAllocation);

                remainingAmount = remainingAmount.subtract(allocation);
                nextYM = nextYM.plusMonths(1);
            }
        }
    }

    private void allocateManually(PaymentTransaction transaction, List<ManualAllocationRequest> allocations, BigDecimal totalAmount) {
        if (allocations == null || allocations.isEmpty()) {
            throw new IllegalArgumentException("Manual allocations list cannot be empty for MANUAL allocation mode");
        }

        BigDecimal sumOfAllocations = allocations.stream()
                .map(ManualAllocationRequest::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (sumOfAllocations.compareTo(totalAmount) != 0) {
            throw new IllegalArgumentException("Sum of manual allocations (" + sumOfAllocations + 
                    ") must equal the transaction amount (" + totalAmount + ")");
        }

        for (ManualAllocationRequest allocReq : allocations) {
            RentPeriod period = rentPeriodRepository.findById(allocReq.getRentPeriodId())
                    .orElseThrow(() -> new IllegalArgumentException("Rent Period not found with ID: " + allocReq.getRentPeriodId()));

            if (!period.getTenant().getId().equals(transaction.getTenant().getId())) {
                throw new IllegalArgumentException("Rent Period " + period.getId() + " does not belong to tenant " + transaction.getTenant().getId());
            }

            if (allocReq.getAmount().compareTo(period.getBalanceDue()) > 0) {
                throw new IllegalArgumentException("Cannot allocate " + allocReq.getAmount() + 
                        " to period " + period.getPeriod() + " which has a balance due of only " + period.getBalanceDue());
            }

            period.pay(allocReq.getAmount());
            rentPeriodRepository.save(period);

            PaymentAllocation paymentAllocation = PaymentAllocation.builder()
                    .paymentTransaction(transaction)
                    .rentPeriod(period)
                    .allocatedAmount(allocReq.getAmount())
                    .build();
            paymentAllocationRepository.save(paymentAllocation);
        }
    }

    @Transactional(readOnly = true)
    public DashboardSummary getDashboardSummary() {
        long totalRooms = roomRepository.count();
        long occupiedRooms = roomRepository.findAll().stream().filter(r -> r.getStatus() == RoomStatus.OCCUPIED).count();
        long vacantRooms = totalRooms - occupiedRooms;
        long activeTenants = tenantRepository.findByStatus(TenantStatus.ACTIVE).size();

        // Calculate total outstanding dues
        BigDecimal totalOutstandingDues = rentPeriodRepository.findByStatusNotOrderByPeriodDesc(RentPeriodStatus.PAID)
                .stream()
                .map(RentPeriod::getBalanceDue)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Calculate this month's collections
        LocalDateTime startOfMonth = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        BigDecimal monthlyCollection = paymentTransactionRepository.findAll().stream()
                .filter(pt -> pt.getPaymentDate().isAfter(startOfMonth) || pt.getPaymentDate().isEqual(startOfMonth))
                .map(PaymentTransaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return DashboardSummary.builder()
                .totalRooms(totalRooms)
                .occupiedRooms(occupiedRooms)
                .vacantRooms(vacantRooms)
                .activeTenants(activeTenants)
                .totalOutstandingDues(totalOutstandingDues)
                .monthlyCollection(monthlyCollection)
                .build();
    }
}
