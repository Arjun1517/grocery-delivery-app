import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ordersAPI } from '../api/orders';
import { paymentsAPI } from '../api/payments';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Checkout = () => {
  const { user } = useAuth();
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const deliveryFee = parseFloat(cart.subtotal || 0) >= 499 ? 0 : 49;
  const cartTotal = parseFloat(cart.subtotal || 0);
  const finalTotal = (cartTotal + deliveryFee).toFixed(2);

  // Form state
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState({
    deliveryStreet: '',
    deliveryCity: '',
    deliveryState: '',
    deliveryZip: '',
    deliveryNotes: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  // Load Razorpay SDK script dynamically
  useEffect(() => {
    // Check if Razorpay is already loaded
    if (window.Razorpay) {
      console.log('[Razorpay] SDK already loaded');
      setRazorpayLoaded(true);
      return;
    }

    console.log('[Razorpay] Loading SDK...');
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    
    script.onload = () => {
      console.log('[Razorpay] SDK loaded successfully');
      setRazorpayLoaded(true);
    };
    
    script.onerror = (error) => {
      console.error('[Razorpay] Failed to load SDK:', error);
      setError('Failed to load payment gateway. Please check your internet connection and refresh the page.');
    };
    
    document.body.appendChild(script);

    // Cleanup: remove script when component unmounts
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handleAddressChange = (e) => {
    setAddress({
      ...address,
      [e.target.name]: e.target.value
    });
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    
    if (!address.deliveryStreet || !address.deliveryCity || !address.deliveryState || !address.deliveryZip) {
      setError('Please fill in all required address fields');
      return;
    }
    
    setError('');
    setStep(2);
  };

  /**
   * Production-grade order placement handler
   * Creates order in database, then initiates payment based on selected method
   */
  const handlePlaceOrder = async () => {
    console.log('[Checkout] handlePlaceOrder called', {
      paymentMethod,
      address,
      cartTotal: finalTotal
    });
    
    // Validation
    if (!address.deliveryStreet || !address.deliveryCity || !address.deliveryState || !address.deliveryZip) {
      setError('Please provide complete delivery address');
      return;
    }

    if (!paymentMethod) {
      setError('Please select a payment method');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      // Step 1: Create order in database
      const orderData = {
        ...address,
        paymentMethod
      };

      console.log('[Checkout] Creating order with data:', orderData);
      
      const order = await ordersAPI.createOrder(orderData);
      
      console.log('[Checkout] Order created successfully:', {
        orderId: order.id,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        status: order.status
      });
      
      // Validate order response
      if (!order || !order.id) {
        throw new Error('Invalid order response: missing order ID');
      }

      // Step 2: Handle payment based on method
      if (paymentMethod === 'COD') {
        // COD: Order is complete, just navigate
        console.log('[Checkout] COD order confirmed, clearing cart');
        await clearCart();
        console.log('[Checkout] Navigating to order page:', `/orders/${order.id}`);
        navigate(`/orders/${order.id}`, { 
          state: { orderPlaced: true } 
        });
        return;
      }

      // ONLINE: Initiate Razorpay payment
      if (paymentMethod === 'ONLINE') {
        console.log('[Checkout] Initiating Razorpay payment for order:', order.id);
        await handleRazorpayPayment(order.id, parseFloat(order.totalAmount));
        // Note: loading state is managed by handleRazorpayPayment
        return;
      }

      // Unknown payment method
      throw new Error('Invalid payment method: ' + paymentMethod);
      
    } catch (err) {
      console.error('[Checkout] Error in handlePlaceOrder:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        stack: err.stack
      });
      
      // Extract error message with priority:
      // 1. Backend error message
      // 2. Error object message
      // 3. Generic fallback
      const errorMessage = err.response?.data?.message 
        || err.response?.data?.error
        || err.message 
        || 'Failed to place order. Please try again.';
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  /**
   * Production-grade Razorpay payment handler
   * Creates Razorpay order, opens checkout popup, handles payment success/failure
   */
  const handleRazorpayPayment = async (orderId, confirmedTotal) => {
    try {
      console.log('[Razorpay] Initiating payment for order:', orderId);
      
      // Step 1: Create Razorpay order on backend
      const paymentIntent = await paymentsAPI.createPaymentIntent({
        orderId: orderId,
        paymentMethod: 'ONLINE',
        customerEmail: user.email
      });

      console.log('[Razorpay] Payment intent created:', {
        razorpayKeyId: paymentIntent.razorpayKeyId ? '***' : 'missing',
        razorpayOrderId: paymentIntent.razorpayOrderId,
        status: paymentIntent.status
      });

      // Validate payment intent response
      if (!paymentIntent.razorpayKeyId || !paymentIntent.razorpayOrderId) {
        throw new Error('Invalid payment response from server: missing Razorpay configuration');
      }

      // Step 2: Configure Razorpay checkout options
      const options = {
        key: paymentIntent.razorpayKeyId, // Razorpay Key ID (public key) - from backend
        amount: Math.round(confirmedTotal * 100), // Amount in paise — from backend order total
        currency: 'INR',
        name: 'Fresh Grocery',
        description: `Order #${orderId}`,
        image: '/logo.png', // Optional: Add your logo
        order_id: paymentIntent.razorpayOrderId, // Razorpay order ID - from backend
        
        // Success handler - called when payment succeeds
        handler: async function (response) {
          console.log('[Razorpay] Payment successful:', {
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature ? '***' : 'missing'
          });
          
          try {
            // Step 3: Verify payment signature on backend (critical security step)
            console.log('[Razorpay] Verifying payment signature...');
            const verificationResult = await paymentsAPI.confirmPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });

            console.log('[Razorpay] Payment verified successfully:', verificationResult);

            // Step 4: Clear cart and navigate to order page
            await clearCart();
            console.log('[Razorpay] Cart cleared, navigating to order page');
            navigate(`/orders/${orderId}`, { 
              state: { paymentSuccess: true } 
            });
            
          } catch (err) {
            console.error('[Razorpay] Verification failed:', {
              message: err.message,
              response: err.response?.data
            });
            setError('Payment verification failed. Please contact support with your payment ID: ' + response.razorpay_payment_id);
            setLoading(false);
          }
        },
        
        // Pre-fill customer details for faster checkout
        prefill: {
          name: user.name || 'Customer',
          email: user.email,
          contact: user.phone || ''
        },
        
        // Customize checkout theme
        theme: {
          color: '#16a34a', // Green theme matching your app
          backdrop_color: 'rgba(0,0,0,0.5)'
        },
        
        // Notes that will be saved with payment (optional)
        notes: {
          order_id: orderId.toString(),
          customer_email: user.email
        },
        
        // Modal behavior
        modal: {
          // Prevent closing popup by clicking outside
          backdropclose: false,
          // Escape key closes popup
          escape: true,
          // Handle modal dismiss (user clicks X or escape)
          ondismiss: function() {
            console.log('[Razorpay] Payment popup dismissed by user');
            setError('Payment was cancelled. Your order is still active - you can retry payment anytime.');
            setLoading(false);
          }
        },
        
        // Retry configuration
        retry: {
          enabled: true,
          max_count: 3
        },
        
        // Timeout (in milliseconds) - payment will fail if not completed
        timeout: 600 // 10 minutes
      };

      // Step 5: Open Razorpay checkout popup
      console.log('[Razorpay] Opening checkout popup');
      const razorpay = new window.Razorpay(options);
      
      // Error handler for payment failures
      razorpay.on('payment.failed', function (response) {
        console.error('[Razorpay] Payment failed:', {
          code: response.error.code,
          description: response.error.description,
          reason: response.error.reason,
          step: response.error.step
        });
        
        setError(`Payment failed: ${response.error.description}. Please try again.`);
        setLoading(false);
        razorpay.close();
      });
      
      razorpay.open();
      
    } catch (err) {
      console.error('[Razorpay] Error initiating payment:', {
        message: err.message,
        response: err.response?.data,
        stack: err.stack
      });
      
      const errorMessage = err.response?.data?.message 
        || err.message 
        || 'Failed to initiate payment. Please try again.';
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 text-sm mb-6">Add items before checkout</p>
          <Link
            to="/products"
            className="inline-block bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar user={user} cart={cart} onLogout={() => { navigate('/login'); }} />

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps - Simplified */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4 max-w-md mx-auto">
            {/* Step 1 */}
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition ${
                step >= 1 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}>
                1
              </div>
              <span className={`ml-2 text-sm ${step >= 1 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Address
              </span>
            </div>

            {/* Divider */}
            <div className={`flex-1 h-px ${step >= 2 ? 'bg-green-600' : 'bg-gray-200'}`}></div>

            {/* Step 2 */}
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition ${
                step >= 2 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}>
                2
              </div>
              <span className={`ml-2 text-sm ${step >= 2 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Payment
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-md p-10">
              {error && (
                <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl font-medium">
                  {error}
                </div>
              )}

              {/* Step 1: Delivery Address */}
              {step === 1 && (
                <form onSubmit={handleAddressSubmit} className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">📍 Delivery Address</h2>
                    
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Street Address <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="deliveryStreet"
                          value={address.deliveryStreet}
                          onChange={handleAddressChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 placeholder-gray-500 transition-all duration-200"
                          placeholder="123 Main St, Apt 4B"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-2">
                            City <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="deliveryCity"
                            value={address.deliveryCity}
                            onChange={handleAddressChange}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 placeholder-gray-500 transition-all duration-200"
                            placeholder="New York"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-2">
                            State <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="deliveryState"
                            value={address.deliveryState}
                            onChange={handleAddressChange}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 placeholder-gray-500 transition-all duration-200"
                            placeholder="NY"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          ZIP Code <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="deliveryZip"
                          value={address.deliveryZip}
                          onChange={handleAddressChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 placeholder-gray-500 transition-all duration-200"
                          placeholder="10001"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Delivery Notes (Optional)
                        </label>
                        <textarea
                          name="deliveryNotes"
                          value={address.deliveryNotes}
                          onChange={handleAddressChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 placeholder-gray-500 transition-all duration-200"
                          placeholder="e.g., Ring doorbell, Leave at door, Allergies..."
                          rows="3"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-4 px-6 rounded-xl font-bold text-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
                  >
                    Continue to Payment →
                  </button>
                </form>
              )}

              {/* Step 2: Payment Method */}
              {step === 2 && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Payment Method</h2>
                    <button
                      onClick={() => setStep(1)}
                      className="text-green-600 hover:text-green-700 font-semibold transition-colors"
                    >
                      ← Edit Address
                    </button>
                  </div>

                  {/* Address Summary */}
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200">
                    <h3 className="font-bold text-gray-900 mb-3">📦 Delivery To:</h3>
                    <p className="text-gray-900 font-medium leading-relaxed">
                      {address.deliveryStreet}<br />
                      {address.deliveryCity}, {address.deliveryState} {address.deliveryZip}
                    </p>
                    {address.deliveryNotes && (
                      <p className="text-gray-700 text-sm mt-3 italic">
                        💡 Note: {address.deliveryNotes}
                      </p>
                    )}
                  </div>

                  {/* Payment Methods */}
                  <div>
                    <h3 className="font-bold text-gray-900 mb-4">Choose Payment Method</h3>
                    <div className="space-y-4">
                      <button
                        onClick={() => setPaymentMethod('COD')}
                        className={`w-full p-5 border-2 rounded-xl transition-all duration-200 text-left transform hover:scale-102 ${
                          paymentMethod === 'COD'
                            ? 'border-green-600 bg-green-50 shadow-lg'
                            : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center">
                          <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center transition-all duration-200 ${
                            paymentMethod === 'COD' 
                              ? 'border-green-600 bg-green-600' 
                              : 'border-gray-300'
                          }`}>
                            {paymentMethod === 'COD' && (
                              <div className="w-3 h-3 bg-white rounded-full"></div>
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">Cash on Delivery</div>
                            <div className="text-sm text-gray-600">Pay when your order arrives</div>
                          </div>
                        </div>
                      </button>

                      <button
                        onClick={() => setPaymentMethod('ONLINE')}
                        className={`w-full p-5 border-2 rounded-xl transition-all duration-200 text-left transform hover:scale-102 ${
                          paymentMethod === 'ONLINE'
                            ? 'border-green-600 bg-green-50 shadow-lg'
                            : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center">
                          <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center transition-all duration-200 ${
                            paymentMethod === 'ONLINE' 
                              ? 'border-green-600 bg-green-600' 
                              : 'border-gray-300'
                          }`}>
                            {paymentMethod === 'ONLINE' && (
                              <div className="w-3 h-3 bg-white rounded-full"></div>
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">Pay Online with Razorpay</div>
                            <div className="text-sm text-gray-600">UPI, Cards, Wallets & More</div>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {paymentMethod === 'ONLINE' && !razorpayLoaded && (
                    <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
                      <p className="text-yellow-800 text-sm font-medium">
                        ⏳ Loading Razorpay payment gateway...
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading || (paymentMethod === 'ONLINE' && !razorpayLoaded)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-4 px-6 rounded-xl font-bold text-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <span className="animate-spin mr-3">⟳</span>
                        {paymentMethod === 'ONLINE' ? 'Processing Payment...' : 'Placing Order...'}
                      </span>
                    ) : (
                      `${paymentMethod === 'ONLINE' ? 'Proceed to Payment' : 'Place Order'} — ₹${finalTotal}`
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-md p-8 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6">📋 Order Summary</h2>
              
              <div className="space-y-4 mb-8 max-h-72 overflow-y-auto">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm pb-3 border-b border-gray-100">
                    <div>
                      <p className="font-bold text-gray-900">{item.productName}</p>
                      <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-bold text-gray-900">₹{parseFloat(item.subtotal || 0).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              
              <div className="space-y-4 border-t-2 border-gray-200 pt-6">
                <div className="flex justify-between text-gray-700">
                  <span className="font-medium">Subtotal</span>
                  <span className="font-bold">₹{cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span className="font-medium">Delivery Fee</span>
                  <span className="font-bold">{deliveryFee === 0 ? <span className="text-green-600 text-sm">FREE</span> : `₹${deliveryFee}`}</span>
                </div>
                <div className="flex justify-between pt-4 border-t-2 border-gray-200">
                  <span className="font-bold text-lg text-gray-900">Total</span>
                  <span className="font-bold text-2xl text-green-600">
                    ₹{finalTotal}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Checkout;
