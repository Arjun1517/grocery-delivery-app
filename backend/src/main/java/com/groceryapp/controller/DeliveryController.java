package com.groceryapp.controller;

/*
 * DELIVERY CONTROLLER - DISABLED FOR GREENCART MODEL
 * 
 * This controller is commented out because the GreenCart pattern does not include
 * delivery partner tracking or real-time location sharing. Orders are managed
 * entirely by the SELLER role with simple status updates.
 * 
 * Preserved for future reference if delivery partner functionality is needed.
 * 
 * To re-enable: uncomment this entire file and restore DELIVERY_PARTNER role in User.java
 */

/*
import com.groceryapp.dto.LocationResponse;
import com.groceryapp.dto.LocationUpdateRequest;
import com.groceryapp.dto.OrderResponse;
import com.groceryapp.dto.UpdateOrderStatusRequest;
import com.groceryapp.model.Order;
import com.groceryapp.service.LocationService;
import com.groceryapp.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private LocationService locationService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDeliveryStats(Authentication authentication) {
        String email = authentication.getName();
        
        Map<String, Object> stats = new HashMap<>();
        
        // Count orders by status for this delivery partner
        Long readyToDeliver = orderService.countOrdersByDeliveryPartnerAndStatus(email, Order.OrderStatus.PACKED);
        Long inTransit = orderService.countOrdersByDeliveryPartnerAndStatus(email, Order.OrderStatus.OUT_FOR_DELIVERY);
        Long deliveredToday = orderService.countOrdersByDeliveryPartnerAndStatusAndDate(email, Order.OrderStatus.DELIVERED);
        
        stats.put("readyToDeliver", readyToDeliver);
        stats.put("inTransit", inTransit);
        stats.put("deliveredToday", deliveredToday);
        
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getMyOrders(
            Authentication authentication,
            @RequestParam(required = false) Order.OrderStatus status) {
        String email = authentication.getName();
        List<OrderResponse> orders = orderService.getOrdersForDeliveryPartner(email, status);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<OrderResponse> getOrderById(
            @PathVariable Long id,
            Authentication authentication) {
        OrderResponse order = orderService.getOrderById(id);
        
        // Verify this order belongs to the logged-in delivery partner
        String email = authentication.getName();
        if (order.getDeliveryPartnerName() == null) {
            return ResponseEntity.notFound().build();
        }
        
        return ResponseEntity.ok(order);
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest request,
            Authentication authentication) {
        String email = authentication.getName();
        OrderResponse updatedOrder = orderService.updateOrderStatus(id, request.getStatus(), email);
        return ResponseEntity.ok(updatedOrder);
    }

    @PostMapping("/orders/{id}/location")
    public ResponseEntity<LocationResponse> updateLocation(
            @PathVariable Long id,
            @Valid @RequestBody LocationUpdateRequest request,
            Authentication authentication) {
        String email = authentication.getName();
        LocationResponse location = locationService.updateLocation(
                id, 
                request.getLatitude(), 
                request.getLongitude(), 
                email
        );
        return ResponseEntity.ok(location);
    }

    @GetMapping("/orders/{id}/location")
    public ResponseEntity<LocationResponse> getLocation(@PathVariable Long id) {
        try {
            LocationResponse location = locationService.getLocation(id);
            return ResponseEntity.ok(location);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
*/
