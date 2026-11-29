package com.groceryapp.service;

import com.groceryapp.dto.LocationResponse;
import com.groceryapp.model.DeliveryLocation;
import com.groceryapp.model.Order;
import com.groceryapp.repository.DeliveryLocationRepository;
import com.groceryapp.repository.OrderRepository;
import com.groceryapp.util.LocationUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class LocationService {

    @Autowired
    private DeliveryLocationRepository deliveryLocationRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public LocationResponse updateLocation(Long orderId, Double latitude, Double longitude, String deliveryPartnerEmail) {
        // Verify order exists and belongs to this delivery partner
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));

        if (order.getDeliveryPartner() == null || 
            !order.getDeliveryPartner().getEmail().equals(deliveryPartnerEmail)) {
            throw new RuntimeException("You are not assigned to this order");
        }

        // Find or create delivery location
        DeliveryLocation location = deliveryLocationRepository.findByOrderId(orderId)
                .orElse(new DeliveryLocation());

        location.setOrderId(orderId);
        location.setLatitude(latitude);
        location.setLongitude(longitude);

        deliveryLocationRepository.save(location);

        // Calculate ETA
        double distanceKm = LocationUtils.calculateDistance(
                latitude, longitude,
                parseLatitude(order),
                parseLongitude(order)
        );
        int etaMinutes = LocationUtils.calculateETA(distanceKm, 20.0); // 20 km/h avg speed

        // Create location broadcast message
        Map<String, Object> locationMessage = new HashMap<>();
        locationMessage.put("orderId", orderId);
        locationMessage.put("latitude", latitude);
        locationMessage.put("longitude", longitude);
        locationMessage.put("etaMinutes", etaMinutes);
        locationMessage.put("distanceKm", Math.round(distanceKm * 100.0) / 100.0);
        locationMessage.put("updatedAt", location.getUpdatedAt());

        // Broadcast to all subscribers of this order's topic
        messagingTemplate.convertAndSend("/topic/order/" + orderId + "/location", locationMessage);

        return new LocationResponse(
                location.getOrderId(),
                location.getLatitude(),
                location.getLongitude(),
                location.getUpdatedAt(),
                etaMinutes,
                Math.round(distanceKm * 100.0) / 100.0
        );
    }

    public LocationResponse getLocation(Long orderId) {
        DeliveryLocation location = deliveryLocationRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Location not found for order: " + orderId));

        return new LocationResponse(
                location.getOrderId(),
                location.getLatitude(),
                location.getLongitude(),
                location.getUpdatedAt(),
                null,
                null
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
}
