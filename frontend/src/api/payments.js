import api from './axios';

/**
 * Production-grade Payments API Service
 * Handles all payment-related API calls with comprehensive error handling
 */
export const paymentsAPI = {
  /**
   * Create a Razorpay payment order
   * Called when user clicks "Proceed to Payment" for online payment
   * 
   * @param {Object} data - Payment request data
   * @param {number} data.orderId - Database order ID
   * @param {string} data.paymentMethod - 'COD' or 'ONLINE'
   * @param {string} data.customerEmail - Customer email address
   * @returns {Promise<Object>} Payment intent with Razorpay key and order ID
   */
  createPaymentIntent: async ({ orderId, paymentMethod, customerEmail }) => {
    try {
      console.log('[API] Creating payment intent:', { orderId, paymentMethod, customerEmail });
      
      const response = await api.post('/payments/create-intent', {
        orderId,
        paymentMethod,
        customerEmail
      });
      
      console.log('[API] Payment intent created:', {
        orderId: response.data.paymentIntentId,
        status: response.data.status
      });
      
      return response.data;
    } catch (error) {
      console.error('[API] Failed to create payment intent:', {
        orderId,
        error: error.response?.data || error.message
      });
      
      // Re-throw with enhanced error message
      throw new Error(
        error.response?.data?.message 
        || error.response?.data?.error
        || error.message 
        || 'Failed to create payment order'
      );
    }
  },

  /**
   * Confirm payment with Razorpay signature verification
   * Called after successful payment in Razorpay popup
   * This is critical for security - verifies payment authenticity
   * 
   * @param {Object} data - Payment confirmation data from Razorpay
   * @param {string} data.razorpayOrderId - Razorpay order ID (order_xxxxx)
   * @param {string} data.razorpayPaymentId - Razorpay payment ID (pay_xxxxx)
   * @param {string} data.razorpaySignature - Signature for verification
   * @returns {Promise<Object>} Confirmation result
   */
  confirmPayment: async ({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
    try {
      console.log('[API] Confirming payment:', { 
        razorpayOrderId, 
        razorpayPaymentId 
        // Never log signature
      });
      
      const response = await api.post('/payments/confirm', {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
      });
      
      console.log('[API] Payment confirmed successfully:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('[API] Payment confirmation failed:', {
        razorpayOrderId,
        razorpayPaymentId,
        error: error.response?.data || error.message
      });
      
      // Re-throw with enhanced error message
      throw new Error(
        error.response?.data?.message 
        || error.response?.data?.error
        || error.message 
        || 'Payment verification failed'
      );
    }
  },

  /**
   * Health check for payment service
   * Can be used to verify payment gateway is operational
   * 
   * @returns {Promise<Object>} Service health status
   */
  healthCheck: async () => {
    try {
      const response = await api.get('/payments/health');
      console.log('[API] Payment service health:', response.data);
      return response.data;
    } catch (error) {
      console.error('[API] Payment service health check failed:', error.message);
      throw error;
    }
  }
};
