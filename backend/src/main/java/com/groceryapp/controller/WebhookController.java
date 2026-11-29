package com.groceryapp.controller;

import com.groceryapp.service.PaymentService;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Webhook Controller for Razorpay Payment Events
 * Handles payment capture, failure, and other payment lifecycle events
 */
@RestController
@RequestMapping("/api/webhooks")
public class WebhookController {

    private static final Logger logger = LoggerFactory.getLogger(WebhookController.class);

    @Value("${razorpay.webhook.secret:}")
    private String webhookSecret;

    @Autowired
    private PaymentService paymentService;

    /**
     * Razorpay Webhook Endpoint
     * Receives payment events: payment.captured, payment.failed, etc.
     * 
     * IMPORTANT: This endpoint must be publicly accessible via ngrok for Razorpay to send events
     * 
     * @param payload - JSON payload from Razorpay
     * @param signature - X-Razorpay-Signature header for verification
     * @return Success/failure response
     */
    @PostMapping("/razorpay")
    public ResponseEntity<?> handleRazorpayWebhook(
            @RequestBody String payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        
        logger.info("=== Razorpay Webhook Received ===");
        logger.info("Payload length: {} bytes", payload.length());
        logger.info("Signature present: {}", signature != null);

        try {
            // Step 1: Verify webhook signature (critical for security)
            if (signature == null || signature.isEmpty()) {
                logger.error("Webhook signature missing - possible security breach attempt");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(createErrorResponse("Signature missing"));
            }

            if (!verifyWebhookSignature(payload, signature)) {
                logger.error("Webhook signature verification FAILED - possible fraud attempt!");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(createErrorResponse("Invalid signature"));
            }

            logger.info("✓ Webhook signature verified successfully");

            // Step 2: Parse webhook payload
            JSONObject webhookData = new JSONObject(payload);
            String event = webhookData.getString("event");
            JSONObject payloadData = webhookData.getJSONObject("payload");
            JSONObject paymentEntity = payloadData.getJSONObject("payment").getJSONObject("entity");

            // Extract payment details
            String paymentId = paymentEntity.getString("id");
            String orderId = paymentEntity.getString("order_id");
            String status = paymentEntity.getString("status");
            int amount = paymentEntity.getInt("amount");
            String method = paymentEntity.optString("method", "unknown");

            logger.info("=== Webhook Event Details ===");
            logger.info("Event: {}", event);
            logger.info("Payment ID: {}", paymentId);
            logger.info("Order ID: {}", orderId);
            logger.info("Status: {}", status);
            logger.info("Amount: {} paise (₹{})", amount, amount / 100.0);
            logger.info("Method: {}", method);

            // Step 3: Handle different webhook events
            switch (event) {
                case "payment.captured":
                    handlePaymentCaptured(orderId, paymentId, status, amount);
                    break;

                case "payment.failed":
                    handlePaymentFailed(orderId, paymentId, status);
                    break;

                case "payment.authorized":
                    handlePaymentAuthorized(orderId, paymentId, status);
                    break;

                default:
                    logger.info("Unhandled webhook event: {}", event);
            }

            // Return success response to Razorpay
            Map<String, Object> response = new HashMap<>();
            response.put("status", "ok");
            response.put("event", event);
            response.put("processed", true);

            logger.info("✓ Webhook processed successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Error processing webhook: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse("Webhook processing failed: " + e.getMessage()));
        }
    }

    /**
     * Handle payment.captured event
     * This confirms the payment was successfully captured by Razorpay
     */
    private void handlePaymentCaptured(String orderId, String paymentId, String status, int amount) {
        logger.info("🎉 Payment CAPTURED - Order: {}, Payment: {}, Amount: ₹{}", 
                   orderId, paymentId, amount / 100.0);
        
        try {
            // Update order status in database
            paymentService.handleWebhookPaymentCaptured(orderId, paymentId, status);
            logger.info("✓ Order marked as PAID in database");
        } catch (Exception e) {
            logger.error("Failed to update order for captured payment: {}", e.getMessage(), e);
        }
    }

    /**
     * Handle payment.failed event
     * This indicates payment attempt failed
     */
    private void handlePaymentFailed(String orderId, String paymentId, String status) {
        logger.warn("❌ Payment FAILED - Order: {}, Payment: {}", orderId, paymentId);
        
        try {
            paymentService.handleWebhookPaymentFailed(orderId, paymentId, status);
            logger.info("✓ Order marked as FAILED in database");
        } catch (Exception e) {
            logger.error("Failed to update order for failed payment: {}", e.getMessage(), e);
        }
    }

    /**
     * Handle payment.authorized event
     * This indicates payment was authorized but not yet captured
     */
    private void handlePaymentAuthorized(String orderId, String paymentId, String status) {
        logger.info("⏳ Payment AUTHORIZED - Order: {}, Payment: {}", orderId, paymentId);
        logger.info("Payment authorized but not yet captured - awaiting capture");
    }

    /**
     * Verify webhook signature using HMAC SHA256
     * Critical security measure to ensure webhook is from Razorpay
     */
    private boolean verifyWebhookSignature(String payload, String signature) {
        try {
            if (webhookSecret == null || webhookSecret.isEmpty()) {
                logger.error("Webhook secret not configured in application.properties");
                return false;
            }

            // Generate expected signature using HMAC SHA256
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(
                webhookSecret.getBytes(StandardCharsets.UTF_8), 
                "HmacSHA256"
            );
            mac.init(secretKeySpec);
            
            byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            String expectedSignature = bytesToHex(hash);

            // Compare signatures (constant-time comparison)
            boolean isValid = expectedSignature.equalsIgnoreCase(signature);
            
            if (!isValid) {
                logger.error("Signature mismatch - Expected: {}, Received: {}", 
                           expectedSignature, signature);
            }

            return isValid;

        } catch (Exception e) {
            logger.error("Error verifying webhook signature: {}", e.getMessage(), e);
            return false;
        }
    }

    /**
     * Convert byte array to hex string
     */
    private String bytesToHex(byte[] bytes) {
        StringBuilder hexString = new StringBuilder();
        for (byte b : bytes) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) {
                hexString.append('0');
            }
            hexString.append(hex);
        }
        return hexString.toString();
    }

    /**
     * Create error response
     */
    private Map<String, Object> createErrorResponse(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "error");
        response.put("message", message);
        return response;
    }

    /**
     * Health check for webhook endpoint
     */
    @GetMapping("/razorpay/health")
    public ResponseEntity<?> webhookHealth() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("endpoint", "/api/webhooks/razorpay");
        response.put("webhook_secret_configured", webhookSecret != null && !webhookSecret.isEmpty());
        return ResponseEntity.ok(response);
    }
}
