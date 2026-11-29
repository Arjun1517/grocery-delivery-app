package com.groceryapp.service;

import com.groceryapp.dto.OrderItemResponse;
import com.groceryapp.dto.OrderResponse;
import com.groceryapp.dto.DeliveryPartnerInfo;
import com.groceryapp.dto.CustomerInfo;
import com.groceryapp.model.*;
import com.groceryapp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    // Product CRUD
    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product product) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        existing.setName(product.getName());
        existing.setCategory(product.getCategory());
        existing.setPrice(product.getPrice());
        existing.setStock(product.getStock());
        existing.setImageUrl(product.getImageUrl());
        existing.setDescription(product.getDescription());
        return productRepository.save(existing);
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    public Map<String, Object> createProductWithImages(
            String name, Long categoryId, String price, String offerPrice, Integer stock, String description,
            MultipartFile image, MultipartFile[] images, FileStorageService fileStorageService) throws IOException {
        
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Product product = new Product();
        product.setName(name);
        product.setCategory(category);
        product.setPrice(new BigDecimal(price));
        
        if (offerPrice != null && !offerPrice.isEmpty()) {
            product.setOfferPrice(new BigDecimal(offerPrice));
        }
        
        product.setStock(stock);
        product.setDescription(description);

        // Handle single image (primary image)
        if (image != null && !image.isEmpty()) {
            String imagePath = fileStorageService.storeFile(image);
            product.setImageUrl(imagePath);
        }

        // Handle multiple images
        if (images != null && images.length > 0) {
            List<String> imagePaths = fileStorageService.storeFiles(images);
            if (!imagePaths.isEmpty()) {
                product.setImages(String.join(",", imagePaths));
            }
        }

        Product savedProduct = productRepository.save(product);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Product created successfully");
        response.put("product", savedProduct);
        response.put("imageUrl", savedProduct.getImageUrl());
        response.put("images", savedProduct.getImages());

        return response;
    }

    // Category CRUD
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

    // Order Management
    public List<OrderResponse> getAllOrders(String statusFilter, LocalDateTime startDate, LocalDateTime endDate) {
        List<Order> orders = orderRepository.findAll();

        if (statusFilter != null && !statusFilter.isEmpty()) {
            Order.OrderStatus status = Order.OrderStatus.valueOf(statusFilter);
            orders = orders.stream()
                    .filter(o -> o.getStatus() == status)
                    .collect(Collectors.toList());
        }

        if (startDate != null) {
            orders = orders.stream()
                    .filter(o -> o.getCreatedAt().isAfter(startDate))
                    .collect(Collectors.toList());
        }

        if (endDate != null) {
            orders = orders.stream()
                    .filter(o -> o.getCreatedAt().isBefore(endDate))
                    .collect(Collectors.toList());
        }

        return orders.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public OrderResponse assignDeliveryPartner(Long orderId, Long partnerId) {
        // DEPRECATED: This method is kept for backward compatibility but not used in GreenCart
        throw new RuntimeException("Delivery partner assignment not supported in GreenCart model");
        
        // Original code commented out:
        // Order order = orderRepository.findById(orderId)
        //         .orElseThrow(() -> new RuntimeException("Order not found"));
        // User partner = userRepository.findById(partnerId)
        //         .orElseThrow(() -> new RuntimeException("Delivery partner not found"));
        // if (partner.getRole() != User.Role.DELIVERY_PARTNER) {
        //     throw new RuntimeException("User is not a delivery partner");
        // }
        // order.setDeliveryPartner(partner);
        // order.setStatus(Order.OrderStatus.PACKED);
        // return convertToResponse(orderRepository.save(order));
    }

    public List<User> getDeliveryPartners() {
        // DEPRECATED: Returns empty list in GreenCart model (no delivery partners)
        return List.of();
        // Original: return userRepository.findByRole(User.Role.DELIVERY_PARTNER);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Statistics
    public Map<String, Object> getStatistics() {
        List<Order> allOrders = orderRepository.findAll();
        LocalDateTime todayStart = LocalDateTime.now().truncatedTo(ChronoUnit.DAYS);

        // Filter orders with valid created_at
        long totalOrdersToday = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(todayStart))
                .count();

        double revenueToday = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(todayStart))
                .filter(o -> o.getPaymentStatus() == Order.PaymentStatus.PAID)
                .mapToDouble(o -> o.getTotalAmount().doubleValue())
                .sum();

        // Count PLACED orders from today only (to match totalOrdersToday)
        long pendingOrders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(todayStart))
                .filter(o -> o.getStatus() == Order.OrderStatus.PLACED)
                .count();

        // REMOVED: activeDeliveryPartners (not used in GreenCart model)
        // long activeDeliveryPartners = userRepository.findByRole(User.Role.DELIVERY_PARTNER).size();
        
        // Add real customer and product counts (using new USER role)
        long totalCustomers = userRepository.findByRole(User.Role.USER).size();
        long productsInStock = productRepository.count();

        return Map.of(
                "totalOrdersToday", totalOrdersToday,
                "revenueToday", String.format("%.2f", revenueToday),
                "pendingOrders", pendingOrders,
                "activeDeliveryPartners", 0L,  // Deprecated in GreenCart
                "totalCustomers", totalCustomers,
                "productsInStock", productsInStock
        );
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
                order.getDeliveryPartner() != null ? order.getDeliveryPartner().getName() : null,
                order.getDeliveryStreet(),
                order.getDeliveryCity(),
                order.getDeliveryState(),
                order.getDeliveryZip(),
                order.getDeliveryNotes(),
                order.getCreatedAt(),
                null,  // etaMinutes
                null   // distanceKm
        );

        // Set nested objects
        if (order.getDeliveryPartner() != null) {
            response.setDeliveryPartner(new DeliveryPartnerInfo(
                    order.getDeliveryPartner().getId(),
                    order.getDeliveryPartner().getName(),
                    order.getDeliveryPartner().getEmail()
            ));
        }

        response.setCustomer(new CustomerInfo(
                order.getCustomer().getId(),
                order.getCustomer().getName(),
                order.getCustomer().getEmail(),
                order.getCustomer().getPhone()
        ));

        response.setPaymentStatus(order.getPaymentStatus());

        return response;
    }
}
