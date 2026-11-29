package com.groceryapp.dto;

import com.groceryapp.model.Order;
import jakarta.validation.constraints.NotNull;

public class UpdateOrderStatusRequest {
    
    @NotNull(message = "Status is required")
    private Order.OrderStatus status;

    // Constructors
    public UpdateOrderStatusRequest() {
    }

    public UpdateOrderStatusRequest(Order.OrderStatus status) {
        this.status = status;
    }

    // Getters and Setters
    public Order.OrderStatus getStatus() {
        return status;
    }

    public void setStatus(Order.OrderStatus status) {
        this.status = status;
    }
}
