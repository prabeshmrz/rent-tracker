package com.renttracker.repository;

import com.renttracker.model.PaymentAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentAllocationRepository extends JpaRepository<PaymentAllocation, Long> {
    List<PaymentAllocation> findByPaymentTransactionId(Long paymentTransactionId);
    List<PaymentAllocation> findByRentPeriodId(Long rentPeriodId);
}
