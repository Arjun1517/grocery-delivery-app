package com.groceryapp.dto;

/**
 * Response DTO for Razorpay payment order creation
 * Contains Razorpay key and order ID needed for frontend checkout popup
 */
public class PaymentIntentResponse {
    
    /**
     * Razorpay Key ID (public key) - sent to frontend to initialize Razorpay checkout
     * For COD orders, this will be null
     */
    private String razorpayKeyId;
    
    /**
     * Razorpay Order ID - unique identifier for this payment order
     * Format: order_xxxxxxxxxxxxx
     * For COD orders, this will be null
     */
    private String razorpayOrderId;
    
    /**
     * Payment status - created, PENDING, authorized, captured, failed
     */
    private String status;

    // Getters and Setters
    public String getRazorpayKeyId() {
        return razorpayKeyId;
    }

    public void setRazorpayKeyId(String razorpayKeyId) {
        this.razorpayKeyId = razorpayKeyId;
    }

    public String getRazorpayOrderId() {
        return razorpayOrderId;
    }

    public void setRazorpayOrderId(String razorpayOrderId) {
        this.razorpayOrderId = razorpayOrderId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    // Constructors
    public PaymentIntentResponse() {
    }

    public PaymentIntentResponse(String razorpayKeyId, String razorpayOrderId, String status) {
        this.razorpayKeyId = razorpayKeyId;
        this.razorpayOrderId = razorpayOrderId;
        this.status = status;
    }

    @Override
    public String toString() {
        return "PaymentIntentResponse{" +
                "razorpayKeyId='" + (razorpayKeyId != null ? "***" : "null") + '\'' +
                ", razorpayOrderId='" + razorpayOrderId + '\'' +
                ", status='" + status + '\'' +
                '}';
    }
}
