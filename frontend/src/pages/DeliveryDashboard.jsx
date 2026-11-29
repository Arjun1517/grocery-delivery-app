import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { deliveryAPI } from '../api/delivery';
import {
  Package,
  Truck,
  CheckCircle,
  MapPin,
  User,
  Phone,
  Mail,
  DollarSign,
  Clock,
  Navigation,
  LogOut,
  LayoutDashboard,
  List,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

const DeliveryDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState(null);
  const [stats, setStats] = useState({
    readyToDeliver: 0,
    inTransit: 0,
    deliveredToday: 0
  });

  // Location sharing state
  const [sharingLocation, setSharingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const watchIdRef = useRef(null);
  const locationIntervalRef = useRef(null);

  useEffect(() => {
    fetchOrders();
    fetchStats();
  }, [statusFilter]);

  useEffect(() => {
    return () => {
      stopSharingLocation();
    };
  }, []);

  const fetchStats = async () => {
    try {
      console.log('[DeliveryDashboard] Fetching delivery stats...');
      const data = await deliveryAPI.getStats();
      console.log('[DeliveryDashboard] Stats loaded:', data);
      setStats(data);
    } catch (err) {
      console.warn('[DeliveryDashboard] Error fetching stats:', err);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await deliveryAPI.getMyOrders(statusFilter);
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await deliveryAPI.updateOrderStatus(orderId, newStatus);
      fetchOrders();
      fetchStats();
      if (selectedOrder?.id === orderId) {
        const updated = await deliveryAPI.getOrderById(orderId);
        setSelectedOrder(updated);
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert(err.response?.data || 'Failed to update order status');
    }
  };

  const getNextStatus = (currentStatus) => {
    const statusMap = {
      'PACKED': 'OUT_FOR_DELIVERY',
      'OUT_FOR_DELIVERY': 'DELIVERED'
    };
    return statusMap[currentStatus] || null;
  };

  const getStatusButton = (order) => {
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus) return null;

    const buttonConfig = {
      'OUT_FOR_DELIVERY': { text: 'Mark as Out for Delivery', icon: Truck },
      'DELIVERED': { text: 'Mark as Delivered', icon: CheckCircle }
    };

    const config = buttonConfig[nextStatus];
    const ButtonIcon = config.icon;

    return (
      <button
        onClick={() => handleStatusUpdate(order.id, nextStatus)}
        className="w-full px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium inline-flex items-center justify-center"
      >
        <ButtonIcon className="w-4 h-4 mr-2" />
        {config.text}
      </button>
    );
  };

  const startSharingLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      return;
    }

    if (!selectedOrder || selectedOrder.status === 'DELIVERED' || selectedOrder.status === 'CANCELLED') {
      setLocationError('Select an active order to share location');
      return;
    }

    setLocationError('');
    setSharingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        sendLocation(position.coords.latitude, position.coords.longitude);
      },
      (err) => {
        console.error('Geolocation error:', err);
        setLocationError('Failed to get your location: ' + err.message);
        setSharingLocation(false);
      }
    );

    watchIdRef.current = navigator.geolocation.watchPosition(
      () => {},
      (err) => {
        console.error('Geolocation watch error:', err);
        setLocationError('Location tracking error: ' + err.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 10000
      }
    );

    locationIntervalRef.current = setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          sendLocation(position.coords.latitude, position.coords.longitude);
        },
        (err) => {
          console.error('Error getting position:', err);
        }
      );
    }, 10000);
  };

  const stopSharingLocation = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current);
      locationIntervalRef.current = null;
    }
    setSharingLocation(false);
  };

  const sendLocation = async (latitude, longitude) => {
    if (!selectedOrder) return;

    try {
      await deliveryAPI.updateLocation(selectedOrder.id, latitude, longitude);
      console.log('Location updated:', latitude, longitude);
    } catch (err) {
      console.error('Error sending location:', err);
    }
  };

  const handleLogout = () => {
    stopSharingLocation();
    logout();
    navigate('/login');
  };

  const getStatusColor = (status) => {
    const colors = {
      'PLACED': 'bg-gray-50 text-gray-700 border-gray-200',
      'PACKED': 'bg-blue-50 text-blue-700 border-blue-200',
      'OUT_FOR_DELIVERY': 'bg-orange-50 text-orange-700 border-orange-200',
      'DELIVERED': 'bg-green-50 text-green-700 border-green-200',
      'CANCELLED': 'bg-red-50 text-red-700 border-red-200'
    };
    return colors[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', active: true },
    { icon: List, label: 'My Deliveries', active: true },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <Truck className="w-8 h-8 text-green-600 mr-3" />
          <div>
            <h1 className="font-bold text-gray-900 text-lg">Delivery Portal</h1>
            <p className="text-xs text-gray-500">Grocery Delivery</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                className="w-full flex items-center px-3 py-2.5 rounded-lg bg-green-50 text-green-700 font-medium"
              >
                <Icon className="w-5 h-5 mr-3" />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center mb-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-green-700 font-bold text-sm">
                {user?.name?.charAt(0) || 'D'}
              </span>
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 py-4">
            <h2 className="text-2xl font-bold text-gray-900">Delivery Dashboard</h2>
            <p className="text-sm text-gray-600 mt-1">Manage your deliveries</p>
          </div>
        </header>

        {/* Content */}
        <div className="p-8">
          {/* Status Overview Cards */}
          <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Package className="w-6 h-6 text-blue-600" />
                </div>
                {stats.readyToDeliver > 0 && (
                  <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full flex items-center">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Action needed
                  </span>
                )}
              </div>
              <p className="text-gray-600 text-sm font-medium mb-1">Ready to Deliver</p>
              <p className="text-3xl font-bold text-gray-900">{stats.readyToDeliver}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center">
                  <Truck className="w-6 h-6 text-orange-600" />
                </div>
              </div>
              <p className="text-gray-600 text-sm font-medium mb-1">In Transit</p>
              <p className="text-3xl font-bold text-gray-900">{stats.inTransit}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Today
                </span>
              </div>
              <p className="text-gray-600 text-sm font-medium mb-1">Delivered Today</p>
              <p className="text-3xl font-bold text-gray-900">{stats.deliveredToday}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Orders List */}
            <div className="lg:col-span-2">
              {/* Filter Buttons */}
              <div className="mb-6 flex flex-wrap gap-3">
                <button
                  onClick={() => setStatusFilter(null)}
                  className={`px-4 py-2.5 rounded-lg font-medium transition-all inline-flex items-center ${
                    statusFilter === null
                      ? 'bg-green-600 text-white shadow-md'
                      : 'bg-white text-gray-700 border-2 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <List className="w-4 h-4 mr-2" />
                  All Orders
                </button>
                <button
                  onClick={() => setStatusFilter('PACKED')}
                  className={`px-4 py-2.5 rounded-lg font-medium transition-all inline-flex items-center ${
                    statusFilter === 'PACKED'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white text-gray-700 border-2 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <Package className="w-4 h-4 mr-2" />
                  Ready to Pick Up
                </button>
                <button
                  onClick={() => setStatusFilter('OUT_FOR_DELIVERY')}
                  className={`px-4 py-2.5 rounded-lg font-medium transition-all inline-flex items-center ${
                    statusFilter === 'OUT_FOR_DELIVERY'
                      ? 'bg-orange-600 text-white shadow-md'
                      : 'bg-white text-gray-700 border-2 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <Truck className="w-4 h-4 mr-2" />
                  In Transit
                </button>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium inline-flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2" />
                  {error}
                </div>
              )}

              {/* Orders List */}
              {loading ? (
                <div className="flex items-center justify-center h-64 bg-white rounded-xl shadow-sm border border-gray-200">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading orders...</p>
                  </div>
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium text-lg">No orders assigned yet</p>
                  <p className="text-gray-500 text-sm mt-2">Orders will appear here when assigned by admin</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className={`bg-white rounded-xl shadow-sm p-5 cursor-pointer transition-all border-2 ${
                        selectedOrder?.id === order.id 
                          ? 'border-green-500 shadow-md' 
                          : 'border-gray-200 hover:shadow-md hover:border-gray-300'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg">Order #{order.id}</h3>
                          <p className="text-sm text-gray-600 font-medium inline-flex items-center mt-1">
                            <User className="w-4 h-4 mr-1" />
                            {order.customerName}
                          </p>
                        </div>
                        <span className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${getStatusColor(order.status)}`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-3 inline-flex items-center">
                        <MapPin className="w-4 h-4 mr-1 text-gray-500" />
                        {order.deliveryStreet}, {order.deliveryCity}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-lg text-gray-900 inline-flex items-center">
                          <DollarSign className="w-5 h-5" />
                          {order.totalAmount}
                        </span>
                        {getStatusButton(order)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column - Order Details */}
            <div className="lg:col-span-1">
              {selectedOrder ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
                  <h2 className="text-lg font-bold text-gray-900 mb-6 inline-flex items-center">
                    <Package className="w-5 h-5 mr-2" />
                    Order Details
                  </h2>
                  
                  {/* Customer Info Card */}
                  <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="flex items-center mb-2">
                      <User className="w-4 h-4 text-blue-600 mr-2" />
                      <h3 className="font-semibold text-gray-900 text-xs uppercase">Customer</h3>
                    </div>
                    <p className="font-medium text-gray-900">{selectedOrder.customerName}</p>
                    <p className="text-sm text-gray-600 inline-flex items-center mt-1">
                      <Mail className="w-3 h-3 mr-1" />
                      {selectedOrder.customerEmail}
                    </p>
                    {selectedOrder.customerPhone && (
                      <p className="text-sm text-gray-600 inline-flex items-center mt-1">
                        <Phone className="w-3 h-3 mr-1" />
                        {selectedOrder.customerPhone}
                      </p>
                    )}
                  </div>

                  {/* Delivery Address Card */}
                  <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-100">
                    <div className="flex items-center mb-2">
                      <MapPin className="w-4 h-4 text-green-600 mr-2" />
                      <h3 className="font-semibold text-gray-900 text-xs uppercase">Delivery Address</h3>
                    </div>
                    <p className="text-gray-900 font-medium">{selectedOrder.deliveryStreet}</p>
                    <p className="text-gray-700 text-sm">{selectedOrder.deliveryCity}, {selectedOrder.deliveryState} {selectedOrder.deliveryZip}</p>
                    {selectedOrder.deliveryNotes && (
                      <p className="text-sm text-gray-600 mt-2 italic">Note: {selectedOrder.deliveryNotes}</p>
                    )}
                  </div>

                  {/* Items Card */}
                  <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center mb-2">
                      <Package className="w-4 h-4 text-gray-600 mr-2" />
                      <h3 className="font-semibold text-gray-900 text-xs uppercase">Items</h3>
                    </div>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {selectedOrder.items.map((item) => (
                        <div key={item.id} className="flex justify-between py-2 border-b border-gray-200 last:border-0">
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{item.productName}</p>
                            <p className="text-xs text-gray-600">×{item.quantity}</p>
                          </div>
                          <p className="font-semibold text-gray-900 text-sm">
                            ${item.priceAtOrder}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between pt-3 font-bold text-gray-900 border-t border-gray-300 mt-2">
                      <span>Total:</span>
                      <span>${selectedOrder.totalAmount}</span>
                    </div>
                  </div>

                  {/* Location Sharing */}
                  {(selectedOrder.status === 'PACKED' || selectedOrder.status === 'OUT_FOR_DELIVERY') && (
                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                      <div className="flex items-center mb-3">
                        <Navigation className="w-4 h-4 text-purple-600 mr-2" />
                        <h3 className="font-semibold text-gray-900 text-xs uppercase">Location Sharing</h3>
                      </div>
                      
                      {locationError && (
                        <div className="mb-3 p-2 bg-red-100 border border-red-300 text-red-700 rounded text-xs font-medium inline-flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          {locationError}
                        </div>
                      )}

                      {sharingLocation ? (
                        <div className="space-y-3">
                          <div className="flex items-center text-sm text-green-600 font-medium">
                            <div className="animate-pulse mr-2 w-3 h-3 bg-green-600 rounded-full"></div>
                            Active - Updating every 10s
                          </div>
                          <button
                            onClick={stopSharingLocation}
                            className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium text-sm"
                          >
                            Stop Sharing
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={startSharingLocation}
                          className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium text-sm inline-flex items-center justify-center"
                        >
                          <Navigation className="w-4 h-4 mr-2" />
                          Start Sharing Location
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center sticky top-24">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">Select an order to view details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DeliveryDashboard;
