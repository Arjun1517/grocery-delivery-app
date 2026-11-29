package com.groceryapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 * Request DTO for confirming Razorpay payment
 * Contains the 3 critical fields needed for signature verification
 */
public class ConfirmPaymentRequest {
    
    @NotBlank(message = "Razorpay Order ID is required")
    @Pattern(regexp = "^order_[A-Za-z0-9]+$", message = "Invalid Razorpay Order ID format")
    private String razorpayOrderId;
    
    @NotBlank(message = "Razorpay Payment ID is required")
    @Pattern(regexp = "^pay_[A-Za-z0-9]+$", message = "Invalid Razorpay Payment ID format")
    private String razorpayPaymentId;
    
    @NotBlank(message = "Razorpay Signature is required")
    private String razorpaySignature;

    // Getters and Setters
    public String getRazorpayOrderId() {
        return razorpayOrderId;
    }

    public void setRazorpayOrderId(String razorpayOrderId) {
        this.razorpayOrderId = razorpayOrderId;
    }

    public String getRazorpayPaymentId() {
        return razorpayPaymentId;
    }

    public void setRazorpayPaymentId(String razorpayPaymentId) {
        this.razorpayPaymentId = razorpayPaymentId;
    }

    public String getRazorpaySignature() {
        return razorpaySignature;
    }

    public void setRazorpaySignature(String razorpaySignature) {
        this.razorpaySignature = razorpaySignature;
    }

    // Constructors
    public ConfirmPaymentRequest() {
    }

    public ConfirmPaymentRequest(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
        this.razorpayOrderId = razorpayOrderId;
        this.razorpayPaymentId = razorpayPaymentId;
        this.razorpaySignature = razorpaySignature;
    }

    @Override
    public String toString() {
        return "ConfirmPaymentRequest{" +
                "razorpayOrderId='" + razorpayOrderId + '\'' +
                ", razorpayPaymentId='" + razorpayPaymentId + '\'' +
                ", razorpaySignature='***'" +  // Never log signatures
                '}';
    }
}
