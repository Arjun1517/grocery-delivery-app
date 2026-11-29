package com.groceryapp.dto;

import java.time.LocalDateTime;

public class LocationResponse {
    private Long orderId;
    private Double latitude;
    private Double longitude;
    private LocalDateTime updatedAt;
    private Integer etaMinutes;
    private Double distanceKm;


    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Integer getEtaMinutes() {
        return etaMinutes;
    }

    public void setEtaMinutes(Integer etaMinutes) {
        this.etaMinutes = etaMinutes;
    }

    public Double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(Double distanceKm) {
        this.distanceKm = distanceKm;
    }

    // Constructors
    public LocationResponse() {
    }

    public LocationResponse(Long orderId, Double latitude, Double longitude, LocalDateTime updatedAt, Integer etaMinutes, Double distanceKm) {
        this.orderId = orderId;
        this.latitude = latitude;
        this.longitude = longitude;
        this.updatedAt = updatedAt;
        this.etaMinutes = etaMinutes;
        this.distanceKm = distanceKm;
    }

}
