package com.groceryapp.controller;

import com.groceryapp.dto.OrderResponse;
import com.groceryapp.model.*;
import com.groceryapp.service.AdminService;
import com.groceryapp.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStatistics(Authentication authentication) {
        return ResponseEntity.ok(adminService.getStatistics());
    }

    // Product CRUD
    @PostMapping("/products")
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        Product created = adminService.createProduct(product);
        return ResponseEntity.ok(created);
    }

    @PostMapping(value = "/products/with-image", consumes = {"multipart/form-data"})
    public ResponseEntity<Map<String, Object>> createProductWithImage(
            @RequestParam("name") String name,
            @RequestParam("categoryId") Long categoryId,
            @RequestParam("price") String price,
            @RequestParam(value = "offerPrice", required = false) String offerPrice,
            @RequestParam("stock") Integer stock,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "images", required = false) MultipartFile[] images) {
        try {
            Map<String, Object> response = adminService.createProductWithImages(
                    name, categoryId, price, offerPrice, stock, description, image, images, fileStorageService
            );
            return ResponseEntity.ok(response);
        } catch (IOException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to upload file: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product product) {
        Product updated = adminService.updateProduct(id, product);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        adminService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // Category CRUD
    @PostMapping("/categories")
    public ResponseEntity<Category> createCategory(@RequestBody Category category) {
        Category created = adminService.createCategory(category);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<Category> updateCategory(@PathVariable Long id, @RequestBody Category category) {
        Category updated = adminService.updateCategory(id, category);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    // Order Management
    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getAllOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        List<OrderResponse> orders = adminService.getAllOrders(status, startDate, endDate);
        return ResponseEntity.ok(orders);
    }

    @PutMapping("/orders/{id}/assign")
    public ResponseEntity<OrderResponse> assignDeliveryPartner(
            @PathVariable Long id,
            @RequestBody Map<String, Long> request,
            Authentication authentication) {
        Long partnerId = request.get("deliveryPartnerId");
        OrderResponse updated = adminService.assignDeliveryPartner(id, partnerId);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/delivery-partners")
    public ResponseEntity<List<User>> getDeliveryPartners() {
        List<User> partners = adminService.getDeliveryPartners();
        return ResponseEntity.ok(partners);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = adminService.getAllUsers();
        return ResponseEntity.ok(users);
    }
}
