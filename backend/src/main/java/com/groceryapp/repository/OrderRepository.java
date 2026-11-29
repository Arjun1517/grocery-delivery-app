package com.groceryapp.repository;

import com.groceryapp.model.Order;
import com.groceryapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomerOrderByCreatedAtDesc(User customer);
    List<Order> findByDeliveryPartnerOrderByCreatedAtDesc(User deliveryPartner);
    List<Order> findByDeliveryPartnerAndStatus(User deliveryPartner, Order.OrderStatus status);
    List<Order> findByStatus(Order.OrderStatus status);
    
    Optional<Order> findByStripePaymentIntentId(String paymentIntentId);
}
