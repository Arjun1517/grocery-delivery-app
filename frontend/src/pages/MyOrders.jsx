import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const STATUS_CONFIG = {
  PLACED:           { label: 'Placed',           color: 'bg-blue-100 text-blue-700' },
  PACKED:           { label: 'Packed',            color: 'bg-yellow-100 text-yellow-700' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery',  color: 'bg-purple-100 text-purple-700' },
  DELIVERED:        { label: 'Delivered',          color: 'bg-green-100 text-green-700' },
  CANCELLED:        { label: 'Cancelled',          color: 'bg-red-100 text-red-600' },
};

const MyOrders = () => {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/orders')
      .then(r => setOrders(r.data))
      .catch(() => setError('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar user={user} cart={cart} onLogout={() => { logout(); navigate('/login'); }} />

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {error && <p className="text-red-500 text-sm">{error}</p>}

        {!loading && orders.length === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📦</div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">No orders yet</h3>
            <p className="text-gray-500 text-sm mb-6">Start shopping to see your orders here</p>
            <Link to="/products" className="bg-green-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 transition">
              Shop Now
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {orders.map(order => {
            const cfg = STATUS_CONFIG[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-600' };
            return (
              <div key={order.id} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold text-gray-900">Order #{order.id}</p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      }) : '—'}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="font-bold text-gray-900">₹{parseFloat(order.totalAmount).toFixed(2)}</span>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${cfg.color}`}>{cfg.label}</span>
                  </div>
                </div>

                {/* Items summary */}
                <div className="border-t border-gray-100 pt-3 space-y-1">
                  {order.items?.slice(0, 3).map(item => (
                    <div key={item.id} className="flex justify-between text-sm text-gray-600">
                      <span>{item.productName} <span className="text-gray-400">×{item.quantity}</span></span>
                      <span>₹{(parseFloat(item.priceAtOrder || 0) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  {order.items?.length > 3 && (
                    <p className="text-xs text-gray-400">+{order.items.length - 3} more items</p>
                  )}
                </div>

                <div className="mt-3">
                  <Link
                    to={`/orders/${order.id}`}
                    className="text-sm text-green-600 hover:text-green-700 font-medium"
                  >
                    Track order →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default MyOrders;
