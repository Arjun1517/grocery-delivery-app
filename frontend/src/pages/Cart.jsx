import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

const Cart = () => {
  const { user, logout } = useAuth();
  const { cart, loading, updateQuantity, removeFromCart, subtotal, totalItems } = useCart();
  const navigate = useNavigate();
  const [updatingIds, setUpdatingIds] = useState(new Set());

  const deliveryFee = subtotal >= 499 ? 0 : 49; // Free above ₹499
  const total = subtotal + deliveryFee;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (updatingIds.has(itemId)) return;
    
    setUpdatingIds(prev => new Set(prev).add(itemId));
    
    try {
      await updateQuantity(itemId, newQuantity);
    } catch (err) {
      console.error('Failed to update quantity:', err);
      toast.error(err.response?.data?.message || err.message || 'Failed to update quantity');
    } finally {
      setUpdatingIds(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  };

  const handleRemove = async (itemId) => {
    if (updatingIds.has(itemId)) return;
    
    setUpdatingIds(prev => new Set(prev).add(itemId));
    
    try {
      await removeFromCart(itemId);
    } catch (err) {
      console.error('Failed to remove item:', err);
      toast.error(err.response?.data?.message || err.message || 'Failed to remove item');
    } finally {
      setUpdatingIds(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin text-3xl mb-3">⏳</div>
          <p className="text-gray-500 text-sm">Loading cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar user={user} cart={cart} onLogout={handleLogout} />

      {/* Main Content */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Shopping Cart</h1>
        
        {cart.items.length === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 text-sm mb-6">Add items to get started</p>
            <Link 
              to="/products"
              className="inline-block bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-white border border-gray-200 rounded-lg p-4 flex gap-4"
                >
                  <img 
                    src={item.imageUrl} 
                    alt={item.productName}
                    className="w-24 h-24 object-cover rounded"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/200?text=No+Image';
                    }}
                  />
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item.productName}</h3>
                    <p className="text-sm text-gray-500 mb-2">₹{parseFloat(item.price || 0).toFixed(2)} each</p>
                    
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center border border-gray-200 rounded">
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1 || updatingIds.has(item.id)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition disabled:opacity-50"
                        >
                          −
                        </button>
                        <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          disabled={updatingIds.has(item.id)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>
                      
                      <p className="font-medium text-gray-900 ml-auto">
                        ₹{parseFloat(item.subtotal || 0).toFixed(2)}
                      </p>
                      
                      <button 
                        onClick={() => handleRemove(item.id)}
                        disabled={updatingIds.has(item.id)}
                        className="text-red-600 hover:text-red-700 text-sm disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Cart Summary */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 sticky top-24">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
                    <span className="font-medium">₹{parseFloat(subtotal || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Delivery Fee</span>
                    <span className="font-medium">{deliveryFee === 0 ? <span className="text-green-600">FREE</span> : `₹${deliveryFee.toFixed(2)}`}</span>
                  </div>
                  {deliveryFee > 0 && (
                    <p className="text-xs text-gray-400">Free delivery on orders above ₹499</p>
                  )}
                  <div className="border-t border-gray-200 pt-3 flex justify-between">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="font-semibold text-gray-900">₹{parseFloat(total || 0).toFixed(2)}</span>
                  </div>
                </div>
                
                <button onClick={() => navigate('/checkout')}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium text-sm transition mb-3">
                  Proceed to Checkout
                </button>
                <Link to="/products"
                  className="block text-center text-green-600 hover:text-green-700 text-sm font-medium mb-2">
                  Continue Shopping
                </Link>
                <Link to="/my-orders"
                  className="block text-center text-gray-500 hover:text-gray-700 text-xs">
                  View past orders
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Cart;
