import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = ({ onSearch, searchValue = '' }) => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const [search, setSearch] = useState(searchValue);
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      navigate(`/products?q=${encodeURIComponent(search)}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    setOpen(false);
  };

  const cartCount = cart?.totalItems || 0;

  return (
    <nav className="bg-white border-b-2 border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        
        {/* Logo */}
        <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2 shrink-0">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-xl">🛒</span>
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-bold text-gray-900 text-lg">FreshCart</span>
            <span className="text-xs text-green-600 font-semibold">Fresh Groceries</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8 ml-8">
          <Link to="/" className="text-gray-700 hover:text-green-600 font-medium text-sm transition">Home</Link>
          <Link to="/products" className="text-gray-700 hover:text-green-600 font-medium text-sm transition">All Products</Link>
          <Link to="/contact" className="text-gray-700 hover:text-green-600 font-medium text-sm transition">Contact</Link>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-sm hidden md:block">
          <div className="relative">
            <input
              type="text"
              placeholder="Search groceries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearch}
              className="w-full px-4 py-2.5 bg-gray-100 border-2 border-gray-200 rounded-full text-sm focus:outline-none focus:border-green-500 focus:bg-white transition"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              🔍
            </button>
          </div>
        </div>

        {/* Right Icons */}
        <div className="flex items-center gap-4">
          {/* Cart */}
          <Link to="/cart" className="relative p-2 hover:bg-gray-100 rounded-lg transition group">
            <svg className="w-6 h-6 text-gray-700 group-hover:text-green-600 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Profile / Auth */}
          {!user ? (
            <Link to="/login" className="hidden sm:block bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2 rounded-full text-sm transition shadow-md hover:shadow-lg">
              Login
            </Link>
          ) : (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 text-white font-bold flex items-center justify-center hover:shadow-lg transition"
              >
                {user.name?.slice(0, 1).toUpperCase() || 'U'}
              </button>
              
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100 text-sm text-gray-600">
                    {user.name}
                  </div>
                  <Link to="/my-orders" onClick={() => setDropdownOpen(false)} className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition">
                    📦 My Orders
                  </Link>
                  <Link to="/my-account" onClick={() => setDropdownOpen(false)} className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition">
                    👤 My Account
                  </Link>
                  {user.role === 'SELLER' && (
                    <Link to="/seller/dashboard" onClick={() => setDropdownOpen(false)} className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition">
                      Seller Panel
                    </Link>
                  )}
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition border-t border-gray-100">
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile Menu */}
          <button onClick={() => setOpen(!open)} className="md:hidden text-gray-700 text-2xl">
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden bg-gradient-to-b from-white to-gray-50 border-t border-gray-200 py-4 px-4 space-y-3">
          <Link to="/" onClick={() => setOpen(false)} className="block px-4 py-2 text-gray-700 hover:bg-green-50 rounded-lg transition font-medium">
            Home
          </Link>
          <Link to="/products" onClick={() => setOpen(false)} className="block px-4 py-2 text-gray-700 hover:bg-green-50 rounded-lg transition font-medium">
            All Products
          </Link>
          
          <div className="relative px-4">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearch}
              className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-green-500"
            />
          </div>

          {!user && (
            <Link to="/login" onClick={() => setOpen(false)} className="block w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg text-center transition">
              Login
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
