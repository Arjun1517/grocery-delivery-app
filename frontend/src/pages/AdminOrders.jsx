import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../api/admin';
import toast from 'react-hot-toast';
import { OrderListSkeleton } from '../components/LoadingSkeleton';
import Pagination from '../components/Pagination';
import { useWebSocket } from '../context/WebSocketContext';
import {
  Package,
  ArrowLeft,
  User,
  Truck,
  MapPin,
  DollarSign,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  ShoppingBag,
  LayoutDashboard,
  ShoppingCart,
  FolderTree,
  FileText,
  Settings,
  LogOut,
  Users,
  Search,
  Wifi,
  WifiOff,
  Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminOrders = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isConnected, subscribe, unsubscribe } = useWebSocket();
  const [orders, setOrders] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [assigningOrder, setAssigningOrder] = useState(null);
  const [selectedPartner, setSelectedPartner] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchOrders();
    fetchDeliveryPartners();
  }, [filter]);

  // Subscribe to real-time order updates
  useEffect(() => {
    if (isConnected) {
      console.log('[AdminOrders] WebSocket connected, subscribing to /topic/orders');
      
      const subscription = subscribe('/topic/orders', (data) => {
        console.log('[AdminOrders] Received order update:', data);
        
        // Show notification based on order event type
        if (data.type === 'NEW_ORDER') {
          toast.success(
            `New Order #${data.order.id} from ${data.order.customer?.name || 'Customer'}`,
            { 
              duration: 5000,
            }
          );
          // Refresh orders to show new order
          fetchOrders();
        } else if (data.type === 'ORDER_STATUS_CHANGED') {
          toast.info(
            `Order #${data.order.id} status changed to ${data.order.status}`,
            { duration: 3000 }
          );
          // Update order in list
          setOrders(prevOrders => 
            prevOrders.map(order => 
              order.id === data.order.id ? { ...order, ...data.order } : order
            )
          );
        } else if (data.type === 'ORDER_ASSIGNED') {
          toast.success(
            `Order #${data.order.id} assigned to ${data.order.deliveryPartner?.name}`,
            { duration: 3000 }
          );
          // Update order in list
          setOrders(prevOrders => 
            prevOrders.map(order => 
              order.id === data.order.id ? { ...order, ...data.order } : order
            )
          );
        }
      });

      return () => {
        if (subscription) {
          unsubscribe('/topic/orders');
        }
      };
    }
  }, [isConnected, subscribe, unsubscribe]);

  const fetchOrders = async () => {
    try {
      console.log('[AdminOrders] Fetching orders...');
      const data = await adminAPI.getAllOrders(filter === 'ALL' ? null : filter);
      console.log('[AdminOrders] Orders loaded:', data);
      setOrders(data);
    } catch (err) {
      console.error('[AdminOrders] Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDeliveryPartners = async () => {
    try {
      const partners = await adminAPI.getDeliveryPartners();
      console.log('[AdminOrders] Delivery partners loaded:', partners);
      setDeliveryPartners(partners);
    } catch (err) {
      console.error('[AdminOrders] Error fetching delivery partners:', err);
    }
  };

  const handleAssignOrder = async (orderId) => {
    if (!selectedPartner) {
      toast.error('Please select a delivery partner');
      return;
    }

    try {
      console.log('[AdminOrders] Assigning order', orderId, 'to partner', selectedPartner);
      await adminAPI.assignOrder(orderId, selectedPartner);
      toast.success('Order assigned successfully!');
      setAssigningOrder(null);
      setSelectedPartner('');
      fetchOrders();
    } catch (err) {
      console.error('[AdminOrders] Error assigning order:', err);
      toast.error('Failed to assign order: ' + (err.response?.data?.message || err.message));
    }
  };

  const filteredOrders = orders.filter(order => {
    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesId = order.id.toString().includes(searchTerm);
      const matchesCustomer = order.customer?.name?.toLowerCase().includes(searchLower) ||
                              order.customerName?.toLowerCase().includes(searchLower) ||
                              order.customer?.email?.toLowerCase().includes(searchLower);
      const matchesDelivery = order.deliveryPartner?.name?.toLowerCase().includes(searchLower);
      
      if (!matchesId && !matchesCustomer && !matchesDelivery) {
        return false;
      }
    }

    // Date filter
    if (dateFrom) {
      const orderDate = new Date(order.createdAt);
      const fromDate = new Date(dateFrom);
      if (orderDate < fromDate) return false;
    }
    if (dateTo) {
      const orderDate = new Date(order.createdAt);
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59); // Include the entire day
      if (orderDate > toDate) return false;
    }

    return true;
  });

  // Pagination calculations
  const totalItems = filteredOrders.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filter, searchTerm, dateFrom, dateTo]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'PLACED': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'PACKED': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'OUT_FOR_DELIVERY': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'DELIVERED': return 'bg-green-50 text-green-700 border-green-200';
      case 'CANCELLED': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PLACED': return Clock;
      case 'PACKED': return Package;
      case 'OUT_FOR_DELIVERY': return Truck;
      case 'DELIVERED': return CheckCircle;
      case 'CANCELLED': return XCircle;
      default: return AlertCircle;
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'PAID': return 'bg-green-50 text-green-700 border-green-200';
      case 'PENDING': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'FAILED': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: ShoppingCart, label: 'Orders', path: '/admin/orders', active: true },
    { icon: ShoppingBag, label: 'Products', path: '/admin/products' },
    { icon: FolderTree, label: 'Categories', path: '/admin/categories' },
    { icon: Users, label: 'Customers', path: '/admin/customers' },
    { icon: Truck, label: 'Delivery Partners', path: '/admin/delivery-partners' },
    { icon: FileText, label: 'Reports', path: '/admin/reports' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <ShoppingBag className="w-8 h-8 text-green-600 mr-3" />
          <div>
            <h1 className="font-bold text-gray-900 text-lg">Admin Panel</h1>
            <p className="text-xs text-gray-500">Grocery Delivery</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-colors ${
                  item.active
                    ? 'bg-green-50 text-green-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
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
                {user?.name?.charAt(0) || 'A'}
              </span>
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => { logout(); navigate('/login'); }}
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
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <button
                  onClick={() => navigate('/admin')}
                  className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Orders Management</h2>
                  <p className="text-sm text-gray-600 mt-1">View and manage all orders</p>
                </div>
              </div>
              {/* WebSocket Connection Indicator */}
              <div className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium ${
                isConnected 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : 'bg-gray-50 text-gray-600 border border-gray-200'
              }`}>
                {isConnected ? (
                  <>
                    <Bell className="w-4 h-4 mr-1.5 animate-pulse" />
                    Live Notifications
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4 mr-1.5" />
                    Connecting...
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-8">
          {/* Search and Filters */}
          <div className="mb-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by Order ID, Customer, or Delivery Partner..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Date From */}
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  placeholder="From Date"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Date To */}
              <div className="relative md:col-start-3">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  placeholder="To Date"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Clear Filters */}
              {(searchTerm || dateFrom || dateTo) && (
                <div className="md:col-span-3 flex justify-end">
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setDateFrom('');
                      setDateTo('');
                    }}
                    className="text-sm text-gray-600 hover:text-gray-900 font-medium"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mb-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex space-x-2 overflow-x-auto">
              {['ALL', 'PLACED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-4 py-2.5 rounded-lg font-medium whitespace-nowrap transition-all ${
                    filter === status
                      ? 'bg-green-600 text-white shadow-md'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {status.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Orders List */}
          {loading ? (
            <OrderListSkeleton count={5} />
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-200">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-xl text-gray-600 font-medium mb-2">No orders found</p>
              <p className="text-gray-500">
                {searchTerm || dateFrom || dateTo 
                  ? 'Try adjusting your search or filters' 
                  : filter === 'ALL' 
                    ? 'No orders have been placed yet' 
                    : `No ${filter.replace(/_/g, ' ')} orders`
                }
              </p>
            </div>
          ) : (
            <>
              {/* Results Info */}
              <div className="mb-4 flex justify-between items-center">
                <p className="text-sm text-gray-600">
                  Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems} orders
                </p>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="5">5 per page</option>
                  <option value="10">10 per page</option>
                  <option value="25">25 per page</option>
                  <option value="50">50 per page</option>
                </select>
              </div>

              <div className="space-y-4">
                {paginatedOrders.map((order) => {
                const StatusIcon = getStatusIcon(order.status);
                return (
                  <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">Order #{order.id}</h3>
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(order.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <span className={`px-3 py-1.5 rounded-lg text-sm font-medium border inline-flex items-center ${getStatusColor(order.status)}`}>
                          <StatusIcon className="w-4 h-4 mr-1.5" />
                          {order.status.replace(/_/g, ' ')}
                        </span>
                        <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${getPaymentStatusColor(order.paymentStatus)}`}>
                          {order.paymentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      {/* Customer Info */}
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                        <div className="flex items-center mb-2">
                          <User className="w-4 h-4 text-blue-600 mr-2" />
                          <p className="text-xs text-blue-700 font-semibold uppercase">Customer</p>
                        </div>
                        <p className="font-bold text-gray-900">{order.customer?.name || order.customerName || 'N/A'}</p>
                        <p className="text-sm text-gray-600">{order.customer?.email || order.customerEmail || 'N/A'}</p>
                      </div>

                      {/* Delivery Partner Info */}
                      <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                        <div className="flex items-center mb-2">
                          <Truck className="w-4 h-4 text-purple-600 mr-2" />
                          <p className="text-xs text-purple-700 font-semibold uppercase">Delivery Partner</p>
                        </div>
                        {order.deliveryPartner ? (
                          <>
                            <p className="font-bold text-gray-900">{order.deliveryPartner.name}</p>
                            <p className="text-sm text-gray-600">{order.deliveryPartner.email}</p>
                          </>
                        ) : (
                          <p className="text-orange-600 font-medium inline-flex items-center">
                            <AlertCircle className="w-4 h-4 mr-1" />
                            Not Assigned
                          </p>
                        )}
                      </div>

                      {/* Delivery Address */}
                      <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                        <div className="flex items-center mb-2">
                          <MapPin className="w-4 h-4 text-green-600 mr-2" />
                          <p className="text-xs text-green-700 font-semibold uppercase">Delivery Address</p>
                        </div>
                        <p className="text-sm text-gray-900 font-medium">{order.deliveryStreet}</p>
                        <p className="text-sm text-gray-600">
                          {order.deliveryCity}, {order.deliveryState} {order.deliveryZip}
                        </p>
                        {order.deliveryNotes && (
                          <p className="text-xs text-gray-500 mt-1 italic">Note: {order.deliveryNotes}</p>
                        )}
                      </div>

                      {/* Order Total */}
                      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                        <div className="flex items-center mb-2">
                          <DollarSign className="w-4 h-4 text-yellow-600 mr-2" />
                          <p className="text-xs text-yellow-700 font-semibold uppercase">Order Total</p>
                        </div>
                        <p className="text-2xl font-bold text-gray-900">${order.totalAmount?.toFixed(2)}</p>
                        <p className="text-sm text-gray-600">{order.paymentMethod || 'RAZORPAY'}</p>
                      </div>
                    </div>

                    {/* Order Items */}
                    {order.items && order.items.length > 0 && (
                      <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center mb-3">
                          <Package className="w-4 h-4 text-gray-600 mr-2" />
                          <p className="text-xs text-gray-600 font-semibold uppercase">Order Items</p>
                        </div>
                        <div className="space-y-2">
                          {order.items.map((item, index) => (
                            <div key={index} className="flex justify-between text-sm py-2 border-b border-gray-200 last:border-0">
                              <span className="text-gray-900 font-medium">
                                {item.quantity}x {item.productName || item.product?.name}
                              </span>
                              <span className="font-bold text-gray-900">
                                ${item.subtotal?.toFixed(2) || (item.priceAtOrder * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Assign Delivery Partner */}
                    {order.status === 'PLACED' && !order.deliveryPartner && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        {assigningOrder === order.id ? (
                          <div className="flex items-center space-x-3">
                            <select
                              value={selectedPartner}
                              onChange={(e) => setSelectedPartner(e.target.value)}
                              className="flex-1 px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            >
                              <option value="">Select Delivery Partner...</option>
                              {deliveryPartners.map((partner) => (
                                <option key={partner.id} value={partner.id}>
                                  {partner.name} ({partner.email})
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => handleAssignOrder(order.id)}
                              className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors inline-flex items-center"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Confirm
                            </button>
                            <button
                              onClick={() => {
                                setAssigningOrder(null);
                                setSelectedPartner('');
                              }}
                              className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setAssigningOrder(order.id)}
                            className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold transition-colors inline-flex items-center justify-center"
                          >
                            <Truck className="w-5 h-5 mr-2" />
                            Assign Delivery Partner
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminOrders;
