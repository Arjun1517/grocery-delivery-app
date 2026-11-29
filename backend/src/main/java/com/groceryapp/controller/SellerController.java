package com.groceryapp.controller;

import com.groceryapp.dto.OrderResponse;
import com.groceryapp.dto.UpdateOrderStatusRequest;
import com.groceryapp.model.*;
import com.groceryapp.service.SellerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * SELLER CONTROLLER - GreenCart Pattern
 * 
 * Minimal seller panel with only essential features:
 * 1. Product Management (CRUD)
 * 2. Order Management (view and update status)
 * 
 * No delivery partner assignment, no complex dashboards, no analytics.
 * Seller manually updates order status through simple dropdown.
 */
@RestController
@RequestMapping("/api/seller")
public class SellerController {

    @Autowired
    private SellerService sellerService;

    // ============================================================
    // PRODUCT MANAGEMENT
    // ============================================================

    /**
     * Get all products (for seller's product list page)
     */
    @GetMapping("/products")
    public ResponseEntity<List<Product>> getAllProducts() {
        List<Product> products = sellerService.getAllProducts();
        return ResponseEntity.ok(products);
    }

    /**
     * Create new product
     */
    @PostMapping("/products")
    public ResponseEntity<Product> createProduct(@Valid @RequestBody Product product) {
        Product created = sellerService.createProduct(product);
        return ResponseEntity.ok(created);
    }

    /**
     * Update existing product
     */
    @PutMapping("/products/{id}")
    public ResponseEntity<Product> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody Product product) {
        Product updated = sellerService.updateProduct(id, product);
        return ResponseEntity.ok(updated);
    }

    /**
     * Delete product
     */
    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        sellerService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // ============================================================
    // CATEGORY MANAGEMENT
    // ============================================================

    /**
     * Get all categories
     */
    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getAllCategories() {
        List<Category> categories = sellerService.getAllCategories();
        return ResponseEntity.ok(categories);
    }

    /**
     * Create new category
     */
    @PostMapping("/categories")
    public ResponseEntity<Category> createCategory(@Valid @RequestBody Category category) {
        Category created = sellerService.createCategory(category);
        return ResponseEntity.ok(created);
    }

    /**
     * Update category
     */
    @PutMapping("/categories/{id}")
    public ResponseEntity<Category> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody Category category) {
        Category updated = sellerService.updateCategory(id, category);
        return ResponseEntity.ok(updated);
    }

    /**
     * Delete category
     */
    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        sellerService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    // ============================================================
    // ORDER MANAGEMENT (Simple - GreenCart Pattern)
    // ============================================================

    /**
     * Get all orders (with optional status filter)
     */
    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getAllOrders(
            @RequestParam(required = false) String status) {
        List<OrderResponse> orders = sellerService.getAllOrders(status);
        return ResponseEntity.ok(orders);
    }

    /**
     * Get single order by ID
     */
    @GetMapping("/orders/{id}")
    public ResponseEntity<OrderResponse> getOrderById(@PathVariable Long id) {
        OrderResponse order = sellerService.getOrderById(id);
        return ResponseEntity.ok(order);
    }

    /**
     * Update order status (simple dropdown: PLACED → PACKED → OUT_FOR_DELIVERY → DELIVERED)
     * No delivery partner assignment needed in GreenCart model
     */
    @PutMapping("/orders/{id}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest request,
            Authentication authentication) {
        OrderResponse updated = sellerService.updateOrderStatus(id, request.getStatus());
        return ResponseEntity.ok(updated);
    }

    /**
     * Simple stats for seller (optional - can be removed for ultra-minimal GreenCart)
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = sellerService.getStatistics();
        return ResponseEntity.ok(stats);
    }
}
