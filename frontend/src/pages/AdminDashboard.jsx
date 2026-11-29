import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../context/WebSocketContext';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { adminAPI } from '../api/admin';
import toast from 'react-hot-toast';
import { 
  Package, 
  DollarSign, 
  Clock, 
  Truck, 
  Users, 
  ShoppingBag,
  LayoutDashboard,
  ShoppingCart,
  FolderTree,
  FileText,
  Settings,
  LogOut,
  TrendingUp,
  AlertCircle,
  Wifi,
  WifiOff
} from 'lucide-react';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { isConnected, subscribe, unsubscribe } = useWebSocket();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  // Subscribe to real-time stats updates
  useEffect(() => {
    if (isConnected) {
      console.log('[AdminDashboard] WebSocket connected, subscribing to /topic/stats');
      
      const subscription = subscribe('/topic/stats', (data) => {
        console.log('[AdminDashboard] Received stats update:', data);
        setStats(prevStats => ({
          ...prevStats,
          ...data
        }));
        toast.success('Dashboard stats updated!', { duration: 2000 });
      });

      return () => {
        if (subscription) {
          unsubscribe('/topic/stats');
        }
      };
    }
  }, [isConnected, subscribe, unsubscribe]);

  const fetchStats = async () => {
    try {
      console.log('[AdminDashboard] Fetching stats...');
      const data = await adminAPI.getStats();
      console.log('[AdminDashboard] Stats loaded:', data);
      setStats(data);
    } catch (err) {
      console.error('[AdminDashboard] Error fetching stats:', err);
      setStats({
        totalOrdersToday: 0,
        revenueToday: '0.00',
        pendingOrders: 0,
        activeDeliveryPartners: 0,
        totalCustomers: 0,
        productsInStock: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Use real stats from backend
  const displayStats = {
    totalOrders: stats?.totalOrdersToday || 0,
    totalRevenue: stats?.revenueToday || '0.00',
    pendingOrders: stats?.pendingOrders || 0,
    activeDeliveryPartners: stats?.activeDeliveryPartners || 0,
    totalCustomers: stats?.totalCustomers || 0,
    productsInStock: stats?.productsInStock || 0
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin', active: true },
    { icon: ShoppingCart, label: 'Orders', path: '/admin/orders', active: false },
    { icon: ShoppingBag, label: 'Products', path: '/admin/products', active: false },
    { icon: FolderTree, label: 'Categories', path: '/admin/categories', active: false },
    { icon: Users, label: 'Customers', path: '/admin/customers', active: false },
    { icon: Truck, label: 'Delivery Partners', path: '/admin/delivery-partners', active: false },
    { icon: FileText, label: 'Reports', path: '/admin/reports', active: false },
    { icon: Settings, label: 'Settings', path: '/admin/settings', active: false },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Logo/Header */}
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <ShoppingBag className="w-8 h-8 text-green-600 mr-3" />
          <div>
            <h1 className="font-bold text-gray-900 text-lg">Admin Panel</h1>
            <p className="text-xs text-gray-500">Grocery Delivery</p>
          </div>
        </div>

        {/* Navigation */}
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

        {/* User Profile & Logout */}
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
          <div className="px-8 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
              <p className="text-sm text-gray-600 mt-1">Welcome back, {user?.name}</p>
            </div>
            {/* WebSocket Connection Indicator */}
            <div className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium ${
              isConnected 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-gray-50 text-gray-600 border border-gray-200'
            }`}>
              {isConnected ? (
                <>
                  <Wifi className="w-4 h-4 mr-1.5" />
                  Live Updates Active
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 mr-1.5" />
                  Connecting...
                </>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-8">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading dashboard...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Orders Today */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                      <Package className="w-6 h-6 text-blue-600" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Today
                    </span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Total Orders Today</h3>
                  <p className="text-3xl font-bold text-gray-900">{displayStats.totalOrders}</p>
                </div>

                {/* Total Revenue */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Today
                    </span>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Revenue Today</h3>
                  <p className="text-3xl font-bold text-gray-900">${displayStats.totalRevenue}</p>
                </div>

                {/* Pending Orders Today */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-orange-600" />
                    </div>
                    {displayStats.pendingOrders > 0 && (
                      <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Action needed
                      </span>
                    )}
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Pending Orders Today</h3>
                  <p className="text-3xl font-bold text-gray-900">{displayStats.pendingOrders}</p>
                </div>

                {/* Active Delivery Partners */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center">
                      <Truck className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Delivery Partners</h3>
                  <p className="text-3xl font-bold text-gray-900">{displayStats.activeDeliveryPartners}</p>
                </div>

                {/* Total Customers */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center">
                      <Users className="w-6 h-6 text-indigo-600" />
                    </div>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Total Customers</h3>
                  <p className="text-3xl font-bold text-gray-900">{displayStats.totalCustomers}</p>
                </div>

                {/* Products in Stock */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-teal-50 flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-teal-600" />
                    </div>
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Products in Stock</h3>
                  <p className="text-3xl font-bold text-gray-900">{displayStats.productsInStock}</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <button
                    onClick={() => navigate('/admin/orders')}
                    className="flex items-center justify-center px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm font-medium"
                  >
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Manage Orders
                  </button>
                  <button
                    onClick={() => alert('Product management feature coming soon! You would be able to add, edit, and delete products with categories and inventory.')}
                    className="flex items-center justify-center px-6 py-4 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    <ShoppingBag className="w-5 h-5 mr-2" />
                    Add Products
                  </button>
                  <button
                    onClick={() => alert('Category management feature coming soon! You would be able to organize products into categories like Fruits, Vegetables, Dairy, etc.')}
                    className="flex items-center justify-center px-6 py-4 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    <FolderTree className="w-5 h-5 mr-2" />
                    Manage Categories
                  </button>
                  <button
                    onClick={() => alert('Reports feature coming soon! You would see:\n\n• Sales analytics & trends\n• Delivery performance metrics\n• Customer insights\n• Revenue breakdowns\n• Popular products\n• Peak hours analysis')}
                    className="flex items-center justify-center px-6 py-4 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    <FileText className="w-5 h-5 mr-2" />
                    View Reports
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
