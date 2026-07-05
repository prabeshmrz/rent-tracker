package com.renttracker.repository;

import com.renttracker.model.PaymentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long> {
    List<PaymentTransaction> findByTenantIdOrderByPaymentDateDesc(Long tenantId);
    List<PaymentTransaction> findAllByOrderByPaymentDateDesc();
}
