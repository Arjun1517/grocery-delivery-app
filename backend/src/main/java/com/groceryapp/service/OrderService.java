package com.groceryapp.service;

import com.groceryapp.dto.CreateOrderRequest;
import com.groceryapp.dto.OrderItemResponse;
import com.groceryapp.dto.OrderResponse;
import com.groceryapp.model.*;
import com.groceryapp.repository.CartItemRepository;
import com.groceryapp.repository.DeliveryLocationRepository;
import com.groceryapp.repository.OrderRepository;
import com.groceryapp.repository.UserRepository;
import com.groceryapp.util.LocationUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DeliveryLocationRepository deliveryLocationRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Transactional
    public OrderResponse createOrderFromCart(String customerEmail, CreateOrderRequest request) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        // Get cart items
        List<CartItem> cartItems = cartItemRepository.findByUser(customer);
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        // Create order
        Order order = new Order();
        order.setCustomer(customer);
        order.setDeliveryStreet(request.getDeliveryStreet());
        order.setDeliveryCity(request.getDeliveryCity());
        order.setDeliveryState(request.getDeliveryState());
        order.setDeliveryZip(request.getDeliveryZip());
        order.setDeliveryNotes(request.getDeliveryNotes());
        order.setStatus(Order.OrderStatus.PLACED);
        
        // Set payment details
        Order.PaymentMethod paymentMethod = Order.PaymentMethod.valueOf(request.getPaymentMethod());
        order.setPaymentMethod(paymentMethod);
        order.setPaymentStatus(Order.PaymentStatus.PENDING);

        // Create order items from cart
        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(cartItem.getProduct());
            orderItem.setQuantity(cartItem.getQuantity());

            // Use offer price if set and lower — never trust frontend amount
            Product p = cartItem.getProduct();
            java.math.BigDecimal unitPrice = (p.getOfferPrice() != null
                    && p.getOfferPrice().compareTo(p.getPrice()) < 0)
                    ? p.getOfferPrice()
                    : p.getPrice();

            orderItem.setPriceAtOrder(unitPrice);
            
            BigDecimal itemTotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            totalAmount = totalAmount.add(itemTotal);
            
            // Decrement stock
            int remaining = p.getStock() - cartItem.getQuantity();
            if (remaining < 0) {
                throw new RuntimeException("Insufficient stock for product: " + p.getName());
            }
            p.setStock(remaining);
            
            orderItems.add(orderItem);
        }

        // Add delivery fee (free for orders >= ₹499)
        BigDecimal deliveryFee = totalAmount.compareTo(new BigDecimal("499")) >= 0
                ? BigDecimal.ZERO
                : new BigDecimal("49");
        BigDecimal grandTotal = totalAmount.add(deliveryFee);

        order.setItems(orderItems);
        order.setTotalAmount(grandTotal);

        // Save order
        Order savedOrder = orderRepository.save(order);

        // Clear cart
        cartItemRepository.deleteByUser(customer);

        return convertToResponse(savedOrder);
    }

    public OrderResponse getOrder(Long orderId, String customerEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));
        
        // Verify this order belongs to the customer
        if (!order.getCustomer().getEmail().equals(customerEmail)) {
            throw new RuntimeException("You are not authorized to view this order");
        }
        
        // Calculate ETA if order is out for delivery
        Optional<DeliveryLocation> locationOpt = deliveryLocationRepository.findByOrderId(orderId);
        if (locationOpt.isPresent() && order.getStatus() == Order.OrderStatus.OUT_FOR_DELIVERY) {
            DeliveryLocation location = locationOpt.get();
            double distanceKm = LocationUtils.calculateDistance(
                    location.getLatitude(), location.getLongitude(),
                    parseLatitude(order),
                    parseLongitude(order)
            );
            int etaMinutes = LocationUtils.calculateETA(distanceKm, 20.0);
            return convertToResponse(order, etaMinutes, Math.round(distanceKm * 100.0) / 100.0);
        }
        
        return convertToResponse(order);
    }

    public List<OrderResponse> getOrdersByCustomer(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
        
        List<Order> orders = orderRepository.findByCustomerOrderByCreatedAtDesc(customer);
        return orders.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<OrderResponse> getOrdersForDeliveryPartner(String email, Order.OrderStatus status) {
        User deliveryPartner = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Delivery partner not found"));

        List<Order> orders;
        if (status != null) {
            orders = orderRepository.findByDeliveryPartnerAndStatus(deliveryPartner, status);
        } else {
            orders = orderRepository.findByDeliveryPartnerOrderByCreatedAtDesc(deliveryPartner);
        }

        return orders.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public OrderResponse getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));
        
        // Calculate ETA if order is out for delivery
        Optional<DeliveryLocation> locationOpt = deliveryLocationRepository.findByOrderId(orderId);
        if (locationOpt.isPresent() && order.getStatus() == Order.OrderStatus.OUT_FOR_DELIVERY) {
            DeliveryLocation location = locationOpt.get();
            double distanceKm = LocationUtils.calculateDistance(
                    location.getLatitude(), location.getLongitude(),
                    parseLatitude(order),
                    parseLongitude(order)
            );
            int etaMinutes = LocationUtils.calculateETA(distanceKm, 20.0);
            return convertToResponse(order, etaMinutes, Math.round(distanceKm * 100.0) / 100.0);
        }
        
        return convertToResponse(order);
    }

    public OrderResponse updateOrderStatus(Long orderId, Order.OrderStatus newStatus, String deliveryPartnerEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));

        // Verify this order is assigned to the logged-in delivery partner
        if (order.getDeliveryPartner() == null || 
            !order.getDeliveryPartner().getEmail().equals(deliveryPartnerEmail)) {
            throw new RuntimeException("You are not assigned to this order");
        }

        // Validate status transition
        validateStatusTransition(order.getStatus(), newStatus);

        order.setStatus(newStatus);
        orderRepository.save(order);

        return convertToResponse(order);
    }

    private void validateStatusTransition(Order.OrderStatus currentStatus, Order.OrderStatus newStatus) {
        // Define valid transitions
        boolean valid = false;
        
        switch (currentStatus) {
            case PLACED:
                valid = newStatus == Order.OrderStatus.PACKED || newStatus == Order.OrderStatus.CANCELLED;
                break;
            case PACKED:
                valid = newStatus == Order.OrderStatus.OUT_FOR_DELIVERY || newStatus == Order.OrderStatus.CANCELLED;
                break;
            case OUT_FOR_DELIVERY:
                valid = newStatus == Order.OrderStatus.DELIVERED;
                break;
            case DELIVERED:
            case CANCELLED:
                valid = false; // Final states
                break;
        }

        if (!valid) {
            throw new RuntimeException("Invalid status transition from " + currentStatus + " to " + newStatus);
        }
    }

    private OrderResponse convertToResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems().stream()
                .map(item -> new OrderItemResponse(
                        item.getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getPriceAtOrder()
                ))
                .collect(Collectors.toList());

        return new OrderResponse(
                order.getId(),
                order.getCustomer().getName(),
                order.getCustomer().getEmail(),
                order.getCustomer().getPhone(),
                itemResponses,
                order.getTotalAmount(),
                order.getStatus(),
                order.getDeliveryPartner() != null ? order.getDeliveryPartner().getName() : null,
                order.getDeliveryStreet(),
                order.getDeliveryCity(),
                order.getDeliveryState(),
                order.getDeliveryZip(),
                order.getDeliveryNotes(),
                order.getCreatedAt(),
                null,  // etaMinutes - set when location available
                null   // distanceKm - set when location available
        );
    }

    private OrderResponse convertToResponse(Order order, Integer etaMinutes, Double distanceKm) {
        List<OrderItemResponse> itemResponses = order.getItems().stream()
                .map(item -> new OrderItemResponse(
                        item.getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getPriceAtOrder()
                ))
                .collect(Collectors.toList());

        return new OrderResponse(
                order.getId(),
                order.getCustomer().getName(),
                order.getCustomer().getEmail(),
                order.getCustomer().getPhone(),
                itemResponses,
                order.getTotalAmount(),
                order.getStatus(),
                order.getDeliveryPartner() != null ? order.getDeliveryPartner().getName() : null,
                order.getDeliveryStreet(),
                order.getDeliveryCity(),
                order.getDeliveryState(),
                order.getDeliveryZip(),
                order.getDeliveryNotes(),
                order.getCreatedAt(),
                etaMinutes,
                distanceKm
        );
    }

    private Double parseLatitude(Order order) {
        // TODO: Geocode address to get real coordinates
        return 40.7128; // Default to NYC
    }

    private Double parseLongitude(Order order) {
        // TODO: Geocode address to get real coordinates
        return -74.0060; // Default to NYC
    }

    // Count methods for delivery dashboard stats
    public long countOrdersByDeliveryPartnerAndStatus(String deliveryPartnerEmail, Order.OrderStatus status) {
        User deliveryPartner = userRepository.findByEmail(deliveryPartnerEmail)
                .orElseThrow(() -> new RuntimeException("Delivery partner not found"));
        
        List<Order> orders = orderRepository.findByDeliveryPartnerAndStatus(deliveryPartner, status);
        return orders.size();
    }

    public long countOrdersByDeliveryPartnerAndStatusAndDate(String deliveryPartnerEmail, Order.OrderStatus status) {
        User deliveryPartner = userRepository.findByEmail(deliveryPartnerEmail)
                .orElseThrow(() -> new RuntimeException("Delivery partner not found"));
        
        // Count delivered orders from today
        List<Order> orders = orderRepository.findByDeliveryPartnerAndStatus(deliveryPartner, status);
        return orders.stream()
                .filter(order -> order.getCreatedAt().toLocalDate().equals(java.time.LocalDate.now()))
                .count();
    }

    // Admin dashboard stats
    public long getTotalOrdersCount() {
        return orderRepository.count();
    }

    public long getTotalCustomersCount() {
        return userRepository.countByRole(User.Role.USER);  // Changed from CUSTOMER to USER
    }

    public long getPendingOrdersCount() {
        return orderRepository.findByStatus(Order.OrderStatus.PLACED).size();
    }

    public long getProductsInStockCount() {
        // Will need to access ProductRepository
        return 0; // Placeholder
    }
}
