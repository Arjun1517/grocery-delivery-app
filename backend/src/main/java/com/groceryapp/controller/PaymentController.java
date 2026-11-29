package com.groceryapp.controller;

import com.groceryapp.dto.ConfirmPaymentRequest;
import com.groceryapp.dto.CreatePaymentIntentRequest;
import com.groceryapp.dto.PaymentIntentResponse;
import com.groceryapp.service.PaymentService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Production-grade Payment Controller for Razorpay Integration
 * Handles payment order creation and verification with comprehensive error handling
 */
@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*", maxAge = 3600)
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);

    @Autowired
    private PaymentService paymentService;

    /**
     * Creates a Razorpay payment order
     * Endpoint: POST /api/payments/create-intent
     * 
     * @param request - Contains orderId, paymentMethod (COD/ONLINE), customerEmail
     * @param authentication - Spring Security authentication object
     * @return PaymentIntentResponse with Razorpay order details
     */
    @PostMapping("/create-intent")
    public ResponseEntity<?> createPaymentIntent(
            @Valid @RequestBody CreatePaymentIntentRequest request,
            Authentication authentication) {
        
        try {
            logger.info("Payment intent creation requested - Order ID: {}, Method: {}, User: {}", 
                       request.getOrderId(), 
                       request.getPaymentMethod(),
                       authentication != null ? authentication.getName() : "anonymous");
            
            // Create payment intent/order via service
            PaymentIntentResponse response = paymentService.createPaymentIntent(
                    request.getOrderId(),
                    request.getPaymentMethod(),
                    request.getCustomerEmail()
            );
            
            logger.info("Payment intent created successfully for order: {}", request.getOrderId());
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            logger.error("Failed to create payment intent for order {}: {}", 
                        request.getOrderId(), e.getMessage());
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            errorResponse.put("orderId", request.getOrderId());
            
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
            
        } catch (Exception e) {
            logger.error("Unexpected error creating payment intent for order {}: {}", 
                        request.getOrderId(), e.getMessage(), e);
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Payment processing failed. Please try again.");
            errorResponse.put("orderId", request.getOrderId());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Verifies Razorpay payment signature and confirms payment
     * Endpoint: POST /api/payments/confirm
     * 
     * This is a critical security endpoint - verifies payment authenticity via signature
     * 
     * @param request - Contains razorpayOrderId, razorpayPaymentId, razorpaySignature
     * @param authentication - Spring Security authentication object
     * @return Success response or error details
     */
    @PostMapping("/confirm")
    public ResponseEntity<?> confirmPayment(
            @Valid @RequestBody ConfirmPaymentRequest request,
            Authentication authentication) {
        
        try {
            logger.info("Payment confirmation requested - Razorpay Order: {}, Payment: {}, User: {}", 
                       request.getRazorpayOrderId(),
                       request.getRazorpayPaymentId(),
                       authentication != null ? authentication.getName() : "anonymous");
            
            // Verify signature and update order status
            boolean success = paymentService.confirmPayment(
                    request.getRazorpayOrderId(),
                    request.getRazorpayPaymentId(),
                    request.getRazorpaySignature()
            );
            
            if (success) {
                logger.info("Payment confirmed successfully - Razorpay Order: {}", request.getRazorpayOrderId());
                
                Map<String, Object> successResponse = new HashMap<>();
                successResponse.put("success", true);
                successResponse.put("message", "Payment verified successfully");
                successResponse.put("razorpayOrderId", request.getRazorpayOrderId());
                successResponse.put("razorpayPaymentId", request.getRazorpayPaymentId());
                
                return ResponseEntity.ok(successResponse);
            } else {
                logger.error("Payment confirmation failed - Razorpay Order: {}", request.getRazorpayOrderId());
                
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Payment verification failed");
                
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
            }
            
        } catch (RuntimeException e) {
            logger.error("Payment confirmation error - Razorpay Order: {}, Error: {}", 
                        request.getRazorpayOrderId(), e.getMessage());
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            errorResponse.put("razorpayOrderId", request.getRazorpayOrderId());
            
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
            
        } catch (Exception e) {
            logger.error("Unexpected error during payment confirmation - Razorpay Order: {}, Error: {}", 
                        request.getRazorpayOrderId(), e.getMessage(), e);
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Payment verification failed. Please contact support.");
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Health check endpoint for payment service
     * Endpoint: GET /api/payments/health
     */
    @GetMapping("/health")
    public ResponseEntity<?> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "Payment Service");
        response.put("provider", "Razorpay");
        return ResponseEntity.ok(response);
    }
}
