import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ordersAPI } from '../api/orders';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';


const OrderTracking = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');
  const intervalRef = useRef(null);

  useEffect(() => {
    fetchOrder();
    // Poll every 10 seconds for status updates
    intervalRef.current = setInterval(fetchOrder, 10000);
    return () => clearInterval(intervalRef.current);  // Proper cleanup
  }, [orderId]);

  const fetchOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const orderData = await ordersAPI.getOrder(orderId);
      setOrder(orderData);
    } catch (err) {
      setError('Failed to load order details.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  // Progress stepper
  const getStatusSteps = () => {
    const steps = [
      { status: 'PLACED', label: 'Placed' },
      { status: 'PACKED', label: 'Packed' },
      { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
      { status: 'DELIVERED', label: 'Delivered' }
    ];

    const currentStatusIndex = steps.findIndex(s => s.status === order?.status);

    return (
      <div className="mb-8">
        <div className="flex justify-between items-center">
          {steps.map((step, index) => {
            const isCompleted = index <= currentStatusIndex;
            const isCurrent = index === currentStatusIndex;

            return (
              <div key={step.status} className="flex flex-1 items-center">
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl transition-all duration-300 transform ${
                    isCompleted
                      ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg scale-110'
                      : 'bg-gray-200 text-gray-500 scale-100'
                  } ${isCurrent ? 'ring-4 ring-green-200' : ''}`}
                >
                  {isCompleted ? (
                    step.emoji
                  ) : (
                    index + 1
                  )}
                </div>
                <span className={`ml-3 text-sm font-bold transition-colors duration-300 ${
                  isCompleted ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {step.label}
                </span>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-3 rounded-full transition-all duration-300 ${
                      isCompleted && index < currentStatusIndex 
                        ? 'bg-gradient-to-r from-green-500 to-green-600' 
                        : 'bg-gray-200'
                    }`}
                  ></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const getStatusColor = (status) => {
    const colors = {
      'PLACED': 'bg-gray-100 text-gray-800 border-2 border-gray-300',
      'PACKED': 'bg-blue-100 text-blue-800 border-2 border-blue-300',
      'OUT_FOR_DELIVERY': 'bg-orange-100 text-orange-800 border-2 border-orange-300',
      'DELIVERED': 'bg-green-100 text-green-800 border-2 border-green-300',
      'CANCELLED': 'bg-red-100 text-red-800 border-2 border-red-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'PLACED': '📦',
      'PACKED': '📋',
      'OUT_FOR_DELIVERY': '🚚',
      'DELIVERED': '✅',
      'CANCELLED': '❌'
    };
    return icons[status] || '❓';
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar user={user} cart={cart} onLogout={handleLogout} />

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block text-5xl mb-6 animate-bounce">📦</div>
            <p className="text-gray-600 font-medium text-lg">Loading tracking information...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 px-6 py-4 rounded-xl font-medium text-center">
            {error}
          </div>
        ) : order ? (
          <div className="space-y-8">
            {/* Order Status and ETA */}
            <div className="bg-white rounded-2xl shadow-md p-10">
              {getStatusSteps()}

              <div className="flex items-center justify-between mt-8 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-8 border-2 border-green-200">
                <div>
                  <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">
                    📍 Estimated Arrival
                  </h2>
                  <div className="flex items-baseline gap-3">
                    <div className="text-5xl font-bold text-green-600">
                      TBD
                    </div>
                    <div className="text-lg text-gray-700">
                      tracking enabled<br/>
                      <span className="text-sm text-gray-500">when out for delivery</span>
                    </div>
                  </div>
                </div>

                <div className={`px-6 py-3 rounded-xl font-bold text-lg transition-all duration-300 ${getStatusColor(order.status)}`}>
                  <span className="mr-2">{getStatusIcon(order.status)}</span>
                  {order.status.replace('_', ' ')}
                </div>
              </div>
            </div>



            {/* Order Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Delivery Info */}
              <div className="bg-white rounded-2xl shadow-md p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">📦 Delivery Details</h3>
                <div className="space-y-5">
                  <div className="border-b-2 border-gray-100 pb-4">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Address</span>
                    <p className="text-lg font-semibold text-gray-900 mt-1">
                      {order.deliveryStreet}<br />
                      {order.deliveryCity}, {order.deliveryState} {order.deliveryZip}
                    </p>
                  </div>
                  <div className="border-b-2 border-gray-100 pb-4">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</span>
                    <p className="text-lg font-semibold text-gray-900 mt-1">{user?.name}</p>
                  </div>
                  {order.deliveryNotes && (
                    <div className="pb-4">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Notes</span>
                      <p className="text-lg font-semibold text-gray-900 mt-1">{order.deliveryNotes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-white rounded-2xl shadow-md p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Order Items</h3>
                <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-start pb-4 border-b-2 border-gray-100">
                        <div>
                          <p className="font-bold text-gray-900 text-lg">{item.productName}</p>
                          <p className="text-sm text-gray-500 mt-1">Quantity: <span className="font-semibold">{item.quantity}</span></p>
                        </div>
                        <p className="font-bold text-green-600 text-lg">${item.priceAtOrder}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">No items in this order</p>
                  )}
                </div>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border-2 border-green-200 flex justify-between items-center">
                  <span className="font-bold text-gray-900 text-lg">💰 Total Amount</span>
                  <span className="font-bold text-green-600 text-2xl">₹{order.totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center">
              <Link
                to="/products"
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
              >
                Continue Shopping
              </Link>
              <button
                onClick={() => window.print()}
                className="bg-gray-600 hover:bg-gray-700 text-white px-8 py-3 rounded-xl font-bold transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
              >
                🖨️ Print Receipt
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-7xl mb-6 opacity-50">🤔</div>
            <p className="text-gray-600 font-medium text-lg">Order not found</p>
            <Link
              to="/products"
              className="inline-block mt-6 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold transition-all duration-200"
            >
              Back to Shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTracking;
