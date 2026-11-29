import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import SellerLayout from '../components/SellerLayout';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const STATUS_OPTIONS = ['PLACED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

const STATUS_COLORS = {
  PLACED:           'bg-blue-100 text-blue-700',
  PACKED:           'bg-yellow-100 text-yellow-700',
  OUT_FOR_DELIVERY: 'bg-purple-100 text-purple-700',
  DELIVERED:        'bg-green-100 text-green-700',
  CANCELLED:        'bg-red-100 text-red-600',
};

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const r = await axios.get(`${API}/api/seller/orders`, { headers: { Authorization: `Bearer ${token}` } });
      setOrders(r.data);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  const handleStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API}/api/seller/orders/${orderId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Status updated');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data || 'Failed to update status');
    }
  };

  return (
    <SellerLayout>
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Orders</h2>

      {loading ? (
        <p className="text-gray-500 text-sm">Loading…</p>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400 text-sm">
          No orders yet
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-gray-800">Order #{order.id}</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {order.customerName} &nbsp;·&nbsp; {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : '—'}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="font-semibold text-gray-800">₹{parseFloat(order.totalAmount).toFixed(2)}</span>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatus(order.id, e.target.value)}
                    className={`text-xs font-medium px-2 py-1 rounded border border-gray-200 cursor-pointer focus:outline-none ${STATUS_COLORS[order.status] || ''}`}
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Items */}
              <div className="border-t border-gray-100 pt-3 space-y-1">
                {order.items?.map(item => (
                  <div key={item.id} className="flex justify-between text-sm text-gray-600">
                    <span>{item.productName} <span className="text-gray-400">× {item.quantity}</span></span>
                    <span>₹{(parseFloat(item.priceAtOrder || item.price || 0) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Address */}
              {order.deliveryStreet && (
                <div className="mt-3 text-xs text-gray-400 bg-gray-50 rounded px-3 py-2">
                  {order.deliveryStreet}, {order.deliveryCity}, {order.deliveryState} {order.deliveryZip}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </SellerLayout>
  );
};

export default SellerOrders;
