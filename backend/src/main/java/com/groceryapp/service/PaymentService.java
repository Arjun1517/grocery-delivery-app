package com.groceryapp.service;

import com.groceryapp.dto.PaymentIntentResponse;
import com.groceryapp.model.Order;
import com.groceryapp.model.Order.PaymentMethod;
import com.groceryapp.model.Order.PaymentStatus;
import com.groceryapp.repository.OrderRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

/**
 * Production-grade Payment Service for Razorpay Integration
 * Handles payment order creation, signature verification, and payment capture
 */
@Service
@Transactional
public class PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);

    @Value("${razorpay.key.id:}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret:}")
    private String razorpayKeySecret;

    private final OrderRepository orderRepository;

    public PaymentService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    /**
     * Creates a Razorpay payment order for online payment or sets up COD
     * 
     * @param orderId - Database order ID
     * @param paymentMethod - COD or ONLINE
     * @param customerEmail - Customer email for payment receipt
     * @return PaymentIntentResponse with Razorpay order details
     */
    public PaymentIntentResponse createPaymentIntent(Long orderId, String paymentMethod, String customerEmail) {
        logger.info("Creating payment intent for order: {}, method: {}", orderId, paymentMethod);
        
        // Fetch order from database
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> {
                    logger.error("Order not found with id: {}", orderId);
                    return new RuntimeException("Order not found with id: " + orderId);
                });

        // Validate order status - only PLACED orders can be paid
        if (order.getStatus() != Order.OrderStatus.PLACED) {
            logger.error("Order {} is not in PLACED status, current status: {}", orderId, order.getStatus());
            throw new RuntimeException("Order is not in a payable state. Current status: " + order.getStatus());
        }

        // Handle Cash on Delivery (COD)
        if ("COD".equalsIgnoreCase(paymentMethod)) {
            logger.info("Processing COD payment for order: {}", orderId);
            order.setPaymentMethod(PaymentMethod.COD);
            order.setPaymentStatus(PaymentStatus.PENDING);
            orderRepository.save(order);
            
            return new PaymentIntentResponse(
                    null,  // No Razorpay key needed for COD
                    null,  // No Razorpay order ID
                    "PENDING"
            );
        }

        // Validate Razorpay configuration for online payments
        if (razorpayKeyId == null || razorpayKeyId.trim().isEmpty() || 
            razorpayKeySecret == null || razorpayKeySecret.trim().isEmpty()) {
            logger.error("Razorpay payment gateway is not configured. " +
                        "Key ID present: {}, Secret present: {}, " +
                        "keyId value: '{}', keySecret length: {}", 
                        razorpayKeyId != null && !razorpayKeyId.isEmpty(),
                        razorpayKeySecret != null && !razorpayKeySecret.isEmpty(),
                        razorpayKeyId != null ? razorpayKeyId.substring(0, Math.min(5, razorpayKeyId.length())) + "..." : "null",
                        razorpayKeySecret != null ? razorpayKeySecret.length() : 0);
            throw new RuntimeException("Razorpay payment gateway is not configured. Please contact support.");
        }

        try {
            // Initialize Razorpay client
            RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            
            // Calculate amount in paise (Razorpay requires smallest currency unit)
            // 1 INR = 100 paise
            int amountInPaise = order.getTotalAmount().multiply(BigDecimal.valueOf(100)).intValue();
            logger.info("Order {} amount: INR {}, paise: {}", orderId, order.getTotalAmount(), amountInPaise);

            // Create Razorpay order request
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "rcpt_order_" + orderId);
            orderRequest.put("notes", new JSONObject()
                    .put("order_id", orderId.toString())
                    .put("customer_email", customerEmail));

            // Create order on Razorpay
            logger.info("Creating Razorpay order for order: {}", orderId);
            com.razorpay.Order razorpayOrder = razorpayClient.orders.create(orderRequest);
            
            String razorpayOrderId = razorpayOrder.get("id");
            logger.info("Razorpay order created successfully. Razorpay Order ID: {}, Status: {}", 
                       razorpayOrderId, razorpayOrder.get("status"));

            // Update database order with Razorpay order ID
            order.setPaymentMethod(PaymentMethod.ONLINE);
            order.setPaymentStatus(PaymentStatus.PENDING);
            order.setStripePaymentIntentId(razorpayOrderId); // Storing Razorpay order ID
            orderRepository.save(order);

            // Return response with Razorpay key and order ID for frontend
            return new PaymentIntentResponse(
                    razorpayKeyId,           // Frontend needs this to initialize Razorpay
                    razorpayOrderId,         // Frontend needs this to open Razorpay checkout
                    razorpayOrder.get("status")
            );
            
        } catch (RazorpayException e) {
            logger.error("Razorpay API error for order {}: {}", orderId, e.getMessage(), e);
            throw new RuntimeException("Failed to create payment order: " + e.getMessage(), e);
        } catch (Exception e) {
            logger.error("Unexpected error creating payment for order {}: {}", orderId, e.getMessage(), e);
            throw new RuntimeException("Payment processing failed. Please try again.", e);
        }
    }

    /**
     * Verifies Razorpay payment signature and marks order as PAID
     * This is critical for security - prevents payment fraud
     * 
     * @param razorpayOrderId - Order ID from Razorpay
     * @param razorpayPaymentId - Payment ID from Razorpay
     * @param razorpaySignature - Signature to verify authenticity
     * @return true if payment verified and order updated
     */
    public boolean confirmPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
        logger.info("Confirming payment - Razorpay Order: {}, Payment: {}", razorpayOrderId, razorpayPaymentId);
        
        // Validate inputs
        if (razorpayOrderId == null || razorpayOrderId.trim().isEmpty() ||
            razorpayPaymentId == null || razorpayPaymentId.trim().isEmpty() ||
            razorpaySignature == null || razorpaySignature.trim().isEmpty()) {
            logger.error("Invalid payment confirmation parameters");
            throw new RuntimeException("Invalid payment parameters");
        }

        // Validate Razorpay configuration
        if (razorpayKeySecret == null || razorpayKeySecret.trim().isEmpty()) {
            logger.error("Razorpay secret key not configured for payment verification");
            throw new RuntimeException("Payment gateway configuration error");
        }

        try {
            // Verify Razorpay signature (critical security step)
            JSONObject attributes = new JSONObject();
            attributes.put("razorpay_order_id", razorpayOrderId);
            attributes.put("razorpay_payment_id", razorpayPaymentId);
            attributes.put("razorpay_signature", razorpaySignature);

            logger.info("Verifying payment signature for order: {}", razorpayOrderId);
            boolean isSignatureValid = Utils.verifyPaymentSignature(attributes, razorpayKeySecret);

            if (!isSignatureValid) {
                logger.error("Payment signature verification FAILED for order: {}. Possible fraud attempt!", razorpayOrderId);
                throw new RuntimeException("Payment signature verification failed. Payment may be fraudulent.");
            }

            logger.info("Payment signature verified successfully for order: {}", razorpayOrderId);

            // Find order in database using Razorpay order ID
            Order order = orderRepository.findByStripePaymentIntentId(razorpayOrderId)
                    .orElseThrow(() -> {
                        logger.error("Order not found for Razorpay order ID: {}", razorpayOrderId);
                        return new RuntimeException("Order not found for this payment");
                    });

            // Check if already paid (idempotency - prevent double processing)
            if (order.getPaymentStatus() == PaymentStatus.PAID) {
                logger.warn("Order {} already marked as PAID. Skipping duplicate payment confirmation.", order.getId());
                return true;
            }

            // Mark order as paid
            order.setPaymentStatus(PaymentStatus.PAID);
            orderRepository.save(order);

            logger.info("Payment confirmed successfully for order: {}, Razorpay Payment ID: {}", 
                       order.getId(), razorpayPaymentId);
            return true;

        } catch (RazorpayException e) {
            logger.error("Razorpay verification error: {}", e.getMessage(), e);
            throw new RuntimeException("Payment verification failed: " + e.getMessage(), e);
        } catch (Exception e) {
            logger.error("Unexpected error during payment confirmation: {}", e.getMessage(), e);
            throw new RuntimeException("Payment confirmation failed. Please contact support.", e);
        }
    }

    /**
     * Deprecated method - use 3-parameter version with signature verification
     */
    @Deprecated
    public boolean confirmPayment(String paymentId) {
        logger.error("Deprecated confirmPayment method called with single parameter");
        throw new RuntimeException("Invalid payment confirmation method. Signature verification required.");
    }

    /**
     * Handle webhook payment.captured event
     * Called when Razorpay confirms payment was captured successfully
     * 
     * @param razorpayOrderId - Razorpay order ID
     * @param razorpayPaymentId - Razorpay payment ID
     * @param status - Payment status from webhook
     */
    public void handleWebhookPaymentCaptured(String razorpayOrderId, String razorpayPaymentId, String status) {
        logger.info("Processing webhook payment.captured event - Order: {}, Payment: {}", 
                   razorpayOrderId, razorpayPaymentId);
        
        try {
            // Find order by Razorpay order ID
            Order order = orderRepository.findByStripePaymentIntentId(razorpayOrderId)
                    .orElseThrow(() -> {
                        logger.error("Order not found for Razorpay order ID: {}", razorpayOrderId);
                        return new RuntimeException("Order not found for webhook");
                    });

            // Check if already marked as paid (idempotency)
            if (order.getPaymentStatus() == PaymentStatus.PAID) {
                logger.warn("Order {} already marked as PAID - webhook duplicate detected", order.getId());
                return;
            }

            // Update order status
            order.setPaymentStatus(PaymentStatus.PAID);
            orderRepository.save(order);

            logger.info("✓ Webhook: Order {} marked as PAID via webhook", order.getId());

        } catch (Exception e) {
            logger.error("Error handling webhook payment.captured: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to process webhook: " + e.getMessage(), e);
        }
    }

    /**
     * Handle webhook payment.failed event
     * Called when payment attempt fails
     * 
     * @param razorpayOrderId - Razorpay order ID
     * @param razorpayPaymentId - Razorpay payment ID
     * @param status - Payment status from webhook
     */
    public void handleWebhookPaymentFailed(String razorpayOrderId, String razorpayPaymentId, String status) {
        logger.info("Processing webhook payment.failed event - Order: {}, Payment: {}", 
                   razorpayOrderId, razorpayPaymentId);
        
        try {
            // Find order by Razorpay order ID
            Order order = orderRepository.findByStripePaymentIntentId(razorpayOrderId)
                    .orElseThrow(() -> {
                        logger.error("Order not found for Razorpay order ID: {}", razorpayOrderId);
                        return new RuntimeException("Order not found for webhook");
                    });

            // Update order status
            order.setPaymentStatus(PaymentStatus.FAILED);
            orderRepository.save(order);

            logger.info("✓ Webhook: Order {} marked as FAILED via webhook", order.getId());

        } catch (Exception e) {
            logger.error("Error handling webhook payment.failed: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to process webhook: " + e.getMessage(), e);
        }
    }
}
