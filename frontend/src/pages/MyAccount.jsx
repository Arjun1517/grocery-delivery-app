import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MyAccount = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar user={user} cart={cart} onLogout={handleLogout} />

      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Account</h1>

        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-green-600 flex items-center justify-center text-white text-2xl font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{user?.name}</h2>
              <p className="text-gray-500 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {[
            { icon: '📦', label: 'My Orders', desc: 'View your order history', to: '/my-orders' },
            { icon: '🛒', label: 'My Cart',   desc: 'View items in your cart',  to: '/cart' },
          ].map(item => (
            <Link key={item.to} to={item.to}
              className="border border-gray-200 rounded-xl p-5 flex items-center gap-4 hover:border-green-400 hover:shadow-sm transition">
              <span className="text-3xl">{item.icon}</span>
              <div>
                <p className="font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>

        <button
          onClick={handleLogout}
          className="w-full border border-red-200 text-red-600 py-2.5 rounded-lg text-sm font-medium hover:bg-red-50 transition"
        >
          Sign out
        </button>
      </div>

      <Footer />
    </div>
  );
};

export default MyAccount;
