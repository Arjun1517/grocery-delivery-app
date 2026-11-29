package com.groceryapp.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/**
 * Request DTO for creating a Razorpay payment order
 * Used when customer proceeds to payment after placing an order
 */
public class CreatePaymentIntentRequest {
    
    @NotBlank(message = "Payment method is required")
    @Pattern(regexp = "^(COD|ONLINE)$", message = "Payment method must be either COD or ONLINE")
    private String paymentMethod;
    
    @NotNull(message = "Order ID is required")
    private Long orderId;
    
    @NotBlank(message = "Customer email is required")
    @Email(message = "Invalid email format")
    private String customerEmail;

    // Getters and Setters
    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    // Constructors
    public CreatePaymentIntentRequest() {
    }

    public CreatePaymentIntentRequest(String paymentMethod, Long orderId, String customerEmail) {
        this.paymentMethod = paymentMethod;
        this.orderId = orderId;
        this.customerEmail = customerEmail;
    }

    @Override
    public String toString() {
        return "CreatePaymentIntentRequest{" +
                "paymentMethod='" + paymentMethod + '\'' +
                ", orderId=" + orderId +
                ", customerEmail='" + customerEmail + '\'' +
                '}';
    }
}
