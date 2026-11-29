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
    private String clientSecret;
    
    /**
     * Razorpay Order ID - unique identifier for this payment order
     * Format: order_xxxxxxxxxxxxx
     * For COD orders, this will be null
     */
    private String paymentIntentId;
    
    /**
     * Payment status - created, PENDING, authorized, captured, failed
     */
    private String status;

    // Getters and Setters
    public String getClientSecret() {
        return clientSecret;
    }

    public void setClientSecret(String clientSecret) {
        this.clientSecret = clientSecret;
    }

    public String getPaymentIntentId() {
        return paymentIntentId;
    }

    public void setPaymentIntentId(String paymentIntentId) {
        this.paymentIntentId = paymentIntentId;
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

    public PaymentIntentResponse(String clientSecret, String paymentIntentId, String status) {
        this.clientSecret = clientSecret;
        this.paymentIntentId = paymentIntentId;
        this.status = status;
    }

    @Override
    public String toString() {
        return "PaymentIntentResponse{" +
                "clientSecret='" + (clientSecret != null ? "***" : "null") + '\'' +
                ", paymentIntentId='" + paymentIntentId + '\'' +
                ", status='" + status + '\'' +
                '}';
    }
}
