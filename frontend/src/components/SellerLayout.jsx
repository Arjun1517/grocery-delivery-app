import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/seller/dashboard',   label: 'Dashboard',    icon: '📊' },
  { to: '/seller/add-product', label: 'Add Product',  icon: '＋' },
  { to: '/seller/products',    label: 'Product List', icon: '☰' },
  { to: '/seller/orders',      label: 'Orders',       icon: '📦' },
];

const SellerLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/seller/login');
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Top Bar */}
      <header className="bg-white border-b border-gray-200 h-14 flex items-center px-6 justify-between shrink-0 z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">G</span>
          </div>
          <span className="font-bold text-gray-800 text-lg">GreenCart</span>
          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium ml-1">Seller</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Hi! <span className="font-semibold text-gray-800">{user?.name}</span></span>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-600 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-52 bg-white border-r border-gray-200 flex flex-col pt-4 shrink-0">
          {NAV.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-3 text-sm font-medium transition
                 ${isActive
                   ? 'bg-green-50 text-green-700 border-r-2 border-green-600'
                   : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'}`
              }
            >
              <span className="text-base">{icon}</span>
              {label}
            </NavLink>
          ))}
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default SellerLayout;
