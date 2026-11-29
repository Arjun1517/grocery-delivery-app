import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  ShoppingBag,
  LayoutDashboard,
  ShoppingCart,
  FolderTree,
  Settings,
  LogOut,
  Users,
  Truck,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  Clock,
  Calendar,
  BarChart3,
  PieChart
} from 'lucide-react';
import api from '../api/axios';

const AdminReports = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('today'); // today, week, month, all

  useEffect(() => {
    fetchData();
  }, [timeRange]);

  const fetchData = async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/orders')
      ]);
      
      setStats(statsRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error('Error fetching reports data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate analytics
  const calculateAnalytics = () => {
    if (!orders || orders.length === 0) {
      return {
        totalOrders: 0,
        totalRevenue: 0,
        avgOrderValue: 0,
        completionRate: 0,
        topProducts: [],
        ordersByStatus: {},
        revenueByDay: []
      };
    }

    const now = new Date();
    const filteredOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt);
      switch(timeRange) {
        case 'today':
          return orderDate.toDateString() === now.toDateString();
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return orderDate >= weekAgo;
        case 'month':
          return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
        default:
          return true;
      }
    });

    const totalOrders = filteredOrders.length;
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    const completedOrders = filteredOrders.filter(o => o.status === 'DELIVERED').length;
    const completionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;

    // Orders by status
    const ordersByStatus = filteredOrders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {});

    // Top products
    const productCounts = {};
    filteredOrders.forEach(order => {
      order.items?.forEach(item => {
        const name = item.productName || item.product?.name;
        if (name) {
          productCounts[name] = (productCounts[name] || 0) + item.quantity;
        }
      });
    });
    const topProducts = Object.entries(productCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    return {
      totalOrders,
      totalRevenue,
      avgOrderValue,
      completionRate,
      topProducts,
      ordersByStatus
    };
  };

  const analytics = calculateAnalytics();

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: ShoppingCart, label: 'Orders', path: '/admin/orders' },
    { icon: ShoppingBag, label: 'Products', path: '/admin/products' },
    { icon: FolderTree, label: 'Categories', path: '/admin/categories' },
    { icon: Users, label: 'Customers', path: '/admin/customers' },
    { icon: Truck, label: 'Delivery Partners', path: '/admin/delivery-partners' },
    { icon: FileText, label: 'Reports', path: '/admin/reports', active: true },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col">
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
          <div className="px-4 md:px-8 py-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Analytics & Reports</h2>
                <p className="text-sm text-gray-600 mt-1">Track your business performance</p>
              </div>
              <div className="mt-4 md:mt-0 flex gap-2">
                {['today', 'week', 'month', 'all'].map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-4 py-2 rounded-lg font-medium text-sm capitalize transition-all ${
                      timeRange === range
                        ? 'bg-green-600 text-white'
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {range === 'all' ? 'All Time' : range}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-4 md:p-8">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading reports...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                      <Package className="w-6 h-6 text-blue-600" />
                    </div>
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-gray-600 text-sm font-medium mb-1">Total Orders</p>
                  <p className="text-3xl font-bold text-gray-900">{analytics.totalOrders}</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-gray-600 text-sm font-medium mb-1">Total Revenue</p>
                  <p className="text-3xl font-bold text-gray-900">${analytics.totalRevenue.toFixed(2)}</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm font-medium mb-1">Avg Order Value</p>
                  <p className="text-3xl font-bold text-gray-900">${analytics.avgOrderValue.toFixed(2)}</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-orange-600" />
                    </div>
                    {analytics.completionRate >= 80 ? (
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <p className="text-gray-600 text-sm font-medium mb-1">Completion Rate</p>
                  <p className="text-3xl font-bold text-gray-900">{analytics.completionRate.toFixed(1)}%</p>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Orders by Status */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center mb-6">
                    <PieChart className="w-5 h-5 text-gray-600 mr-2" />
                    <h3 className="text-lg font-bold text-gray-900">Orders by Status</h3>
                  </div>
                  <div className="space-y-4">
                    {Object.entries(analytics.ordersByStatus).map(([status, count]) => {
                      const percentage = analytics.totalOrders > 0 
                        ? (count / analytics.totalOrders) * 100 
                        : 0;
                      const colors = {
                        'PLACED': 'bg-yellow-500',
                        'PACKED': 'bg-blue-500',
                        'OUT_FOR_DELIVERY': 'bg-orange-500',
                        'DELIVERED': 'bg-green-500',
                        'CANCELLED': 'bg-red-500'
                      };
                      return (
                        <div key={status}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">{status.replace(/_/g, ' ')}</span>
                            <span className="text-sm font-bold text-gray-900">{count} ({percentage.toFixed(0)}%)</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`${colors[status] || 'bg-gray-500'} h-2 rounded-full`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Top Products */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center mb-6">
                    <BarChart3 className="w-5 h-5 text-gray-600 mr-2" />
                    <h3 className="text-lg font-bold text-gray-900">Top Products</h3>
                  </div>
                  {analytics.topProducts.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No product data available</p>
                  ) : (
                    <div className="space-y-4">
                      {analytics.topProducts.map((product, index) => {
                        const maxCount = analytics.topProducts[0]?.count || 1;
                        const percentage = (product.count / maxCount) * 100;
                        return (
                          <div key={index}>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700 truncate">{product.name}</span>
                              <span className="text-sm font-bold text-gray-900">{product.count} sold</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-500 h-2 rounded-full"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Insights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <Package className="w-8 h-8 text-blue-600 mb-3" />
                  <h4 className="font-bold text-gray-900 mb-2">Order Insights</h4>
                  <p className="text-sm text-gray-700">
                    Peak ordering time analysis, average delivery duration, and order patterns would be shown here.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                  <Users className="w-8 h-8 text-green-600 mb-3" />
                  <h4 className="font-bold text-gray-900 mb-2">Customer Insights</h4>
                  <p className="text-sm text-gray-700">
                    Customer retention rate, repeat purchase analysis, and customer lifetime value metrics.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
                  <Truck className="w-8 h-8 text-purple-600 mb-3" />
                  <h4 className="font-bold text-gray-900 mb-2">Delivery Insights</h4>
                  <p className="text-sm text-gray-700">
                    Delivery partner performance, average delivery times, and route optimization suggestions.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminReports;
