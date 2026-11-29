package com.groceryapp.service;

import com.groceryapp.dto.OrderItemResponse;
import com.groceryapp.dto.OrderResponse;
import com.groceryapp.dto.CustomerInfo;
import com.groceryapp.model.*;
import com.groceryapp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * SELLER SERVICE - GreenCart Pattern
 * 
 * Simplified service for seller operations:
 * - Product management (CRUD)
 * - Order viewing and status updates
 * - Basic statistics
 * 
 * No delivery partner assignment, no complex analytics.
 */
@Service
public class SellerService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    // ============================================================
    // PRODUCT MANAGEMENT
    // ============================================================

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product product) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        existing.setName(product.getName());
        existing.setCategory(product.getCategory());
        existing.setPrice(product.getPrice());
        existing.setOfferPrice(product.getOfferPrice());
        existing.setStock(product.getStock());
        existing.setImageUrl(product.getImageUrl());
        existing.setImages(product.getImages());
        existing.setDescription(product.getDescription());
        return productRepository.save(existing);
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    // ============================================================
    // CATEGORY MANAGEMENT
    // ============================================================

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category category) {
        Category existing = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        existing.setName(category.getName());
        return categoryRepository.save(existing);
    }

    public void deleteCategory(Long id) {
        categoryRepository.deleteById(id);
    }

    // ============================================================
    // ORDER MANAGEMENT (Simple - GreenCart Pattern)
    // ============================================================

    /**
     * Get all orders with optional status filter
     */
    public List<OrderResponse> getAllOrders(String statusFilter) {
        List<Order> orders = orderRepository.findAll();

        if (statusFilter != null && !statusFilter.isEmpty()) {
            Order.OrderStatus status = Order.OrderStatus.valueOf(statusFilter);
            orders = orders.stream()
                    .filter(o -> o.getStatus() == status)
                    .collect(Collectors.toList());
        }

        return orders.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt())) // Newest first
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get single order by ID
     */
    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        return convertToResponse(order);
    }

    /**
     * Update order status (simple dropdown: PLACED → PACKED → OUT_FOR_DELIVERY → DELIVERED)
     * No delivery partner assignment needed in GreenCart model
     */
    public OrderResponse updateOrderStatus(Long orderId, Order.OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Validate status transition (simple validation)
        validateStatusTransition(order.getStatus(), newStatus);

        order.setStatus(newStatus);
        return convertToResponse(orderRepository.save(order));
    }

    /**
     * Simple statistics for seller panel
     */
    public Map<String, Object> getStatistics() {
        List<Order> allOrders = orderRepository.findAll();
        LocalDateTime todayStart = LocalDateTime.now().truncatedTo(ChronoUnit.DAYS);

        // Orders today
        long totalOrdersToday = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(todayStart))
                .count();

        // Revenue today
        double revenueToday = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(todayStart))
                .filter(o -> o.getPaymentStatus() == Order.PaymentStatus.PAID)
                .mapToDouble(o -> o.getTotalAmount().doubleValue())
                .sum();

        // Pending orders (PLACED status)
        long pendingOrders = allOrders.stream()
                .filter(o -> o.getStatus() == Order.OrderStatus.PLACED)
                .count();

        // Total customers
        long totalCustomers = userRepository.countByRole(User.Role.USER);
        
        // Products in stock
        long productsInStock = productRepository.count();

        return Map.of(
                "totalProducts", productsInStock,
                "totalOrders", (long) allOrders.size(),
                "revenue", String.format("%.2f", allOrders.stream()
                        .filter(o -> o.getPaymentStatus() == Order.PaymentStatus.PAID)
                        .mapToDouble(o -> o.getTotalAmount().doubleValue())
                        .sum()),
                "pendingOrders", pendingOrders,
                "totalCustomers", totalCustomers,
                "revenueToday", String.format("%.2f", revenueToday),
                "totalOrdersToday", totalOrdersToday
        );
    }

    // ============================================================
    // HELPER METHODS
    // ============================================================

    private void validateStatusTransition(Order.OrderStatus currentStatus, Order.OrderStatus newStatus) {
        // Simple validation - seller can move forward or cancel
        // PLACED → PACKED → OUT_FOR_DELIVERY → DELIVERED
        boolean valid = false;
        
        switch (currentStatus) {
            case PLACED:
                valid = newStatus == Order.OrderStatus.PACKED || newStatus == Order.OrderStatus.CANCELLED;
                break;
            case PACKED:
                valid = newStatus == Order.OrderStatus.OUT_FOR_DELIVERY || newStatus == Order.OrderStatus.CANCELLED;
                break;
            case OUT_FOR_DELIVERY:
                valid = newStatus == Order.OrderStatus.DELIVERED || newStatus == Order.OrderStatus.CANCELLED;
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
        OrderResponse response = new OrderResponse(
                order.getId(),
                order.getCustomer().getName(),
                order.getCustomer().getEmail(),
                order.getCustomer().getPhone(),
                order.getItems().stream().map(item -> new OrderItemResponse(
                        item.getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getPriceAtOrder()
                )).collect(Collectors.toList()),
                order.getTotalAmount(),
                order.getStatus(),
                null, // deliveryPartnerName - not used in GreenCart
                order.getDeliveryStreet(),
                order.getDeliveryCity(),
                order.getDeliveryState(),
                order.getDeliveryZip(),
                order.getDeliveryNotes(),
                order.getCreatedAt(),
                null,  // etaMinutes - not used in GreenCart
                null   // distanceKm - not used in GreenCart
        );

        // Set customer info
        response.setCustomer(new CustomerInfo(
                order.getCustomer().getId(),
                order.getCustomer().getName(),
                order.getCustomer().getEmail(),
                order.getCustomer().getPhone()
        ));

        // Set payment status
        response.setPaymentStatus(order.getPaymentStatus());

        return response;
    }
}
