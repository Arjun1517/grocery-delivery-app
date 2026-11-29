package com.groceryapp.controller;

import com.groceryapp.dto.ProductResponse;
import com.groceryapp.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }
    
    @GetMapping("/debug")
    public ResponseEntity<Map<String, Object>> debugProducts() {
        List<ProductResponse> products = productService.getAllProducts();
        Map<String, Object> debug = new HashMap<>();
        debug.put("total", products.size());
        debug.put("first_product", products.isEmpty() ? null : Map.of(
            "id", products.get(0).getId(),
            "name", products.get(0).getName(),
            "image_url", products.get(0).getImageUrl()
        ));
        debug.put("last_product", products.isEmpty() ? null : Map.of(
            "id", products.get(products.size()-1).getId(),
            "name", products.get(products.size()-1).getName(),
            "image_url", products.get(products.size()-1).getImageUrl()
        ));
        debug.put("unique_images", products.stream()
            .map(ProductResponse::getImageUrl)
            .distinct()
            .count());
        return ResponseEntity.ok(debug);
    }

    @GetMapping("/search")
    public ResponseEntity<List<ProductResponse>> searchProducts(@RequestParam String q) {
        return ResponseEntity.ok(productService.searchProducts(q));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<ProductResponse>> getProductsByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(productService.getProductsByCategory(categoryId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }
}
