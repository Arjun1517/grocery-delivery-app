package com.groceryapp.repository;

import com.groceryapp.model.DeliveryLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DeliveryLocationRepository extends JpaRepository<DeliveryLocation, Long> {
    Optional<DeliveryLocation> findByOrderId(Long orderId);
}
