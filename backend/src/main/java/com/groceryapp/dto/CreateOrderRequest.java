package com.groceryapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

public class CreateOrderRequest {
    
    @NotBlank(message = "Delivery street is required")
    private String deliveryStreet;
    
    @NotBlank(message = "Delivery city is required")
    private String deliveryCity;
    
    @NotBlank(message = "Delivery state is required")
    private String deliveryState;
    
    @NotBlank(message = "Delivery zip is required")
    private String deliveryZip;
    
    private String deliveryNotes;
    
    @NotBlank(message = "Payment method is required")
    private String paymentMethod; // "COD" or "ONLINE"


    public String getDeliveryStreet() {
        return deliveryStreet;
    }

    public void setDeliveryStreet(String deliveryStreet) {
        this.deliveryStreet = deliveryStreet;
    }

    public String getDeliveryCity() {
        return deliveryCity;
    }

    public void setDeliveryCity(String deliveryCity) {
        this.deliveryCity = deliveryCity;
    }

    public String getDeliveryState() {
        return deliveryState;
    }

    public void setDeliveryState(String deliveryState) {
        this.deliveryState = deliveryState;
    }

    public String getDeliveryZip() {
        return deliveryZip;
    }

    public void setDeliveryZip(String deliveryZip) {
        this.deliveryZip = deliveryZip;
    }

    public String getDeliveryNotes() {
        return deliveryNotes;
    }

    public void setDeliveryNotes(String deliveryNotes) {
        this.deliveryNotes = deliveryNotes;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    // Constructors
    public CreateOrderRequest() {
    }

    public CreateOrderRequest(String deliveryStreet, String deliveryCity, String deliveryState, String deliveryZip, String deliveryNotes, String paymentMethod) {
        this.deliveryStreet = deliveryStreet;
        this.deliveryCity = deliveryCity;
        this.deliveryState = deliveryState;
        this.deliveryZip = deliveryZip;
        this.deliveryNotes = deliveryNotes;
        this.paymentMethod = paymentMethod;
    }

}
