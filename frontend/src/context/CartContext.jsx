import { createContext, useContext, useState, useEffect } from 'react';
import { cartAPI } from '../api/cart';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({
    items: [],
    subtotal: 0,
    totalItems: 0
  });
  const [loading, setLoading] = useState(true);

  // Load cart on mount
  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      console.log('[CartContext] Fetching cart...');
      const data = await cartAPI.getCart();
      console.log('[CartContext] Cart loaded:', data);
      setCart(data);
    } catch (err) {
      // Suppress 403/404 errors gracefully - these are expected when user isn't authenticated yet
      // or cart is empty. Don't treat them as errors - just initialize an empty cart.
      if (err.response?.status === 403 || err.response?.status === 404) {
        console.log('[CartContext] Cart endpoint returned', err.response?.status, '- initializing empty cart (this is normal)');
      } else {
        console.warn('[CartContext] Unexpected error fetching cart:', {
          status: err.response?.status,
          message: err.message
        });
      }
      // Initialize empty cart regardless - user can add items or it will be refreshed after auth
      setCart({ items: [], subtotal: 0, totalItems: 0 });
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      const data = await cartAPI.addToCart(productId, quantity);
      setCart(data);
      return true;
    } catch (err) {
      console.error('[CartContext] Error adding to cart:', err);
      throw err;
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      const data = await cartAPI.updateQuantity(cartItemId, quantity);
      setCart(data);
      return true;
    } catch (err) {
      console.error('[CartContext] Error updating quantity:', err);
      throw err;
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      const data = await cartAPI.removeFromCart(cartItemId);
      setCart(data);
      return true;
    } catch (err) {
      console.error('[CartContext] Error removing from cart:', err);
      throw err;
    }
  };

  const clearCart = async () => {
    try {
      await cartAPI.clearCart();
      setCart({ items: [], subtotal: 0, totalItems: 0 });
    } catch (err) {
      console.error('[CartContext] Error clearing cart:', err);
    }
  };

  const value = {
    cart,
    loading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItems: cart.totalItems,
    subtotal: cart.subtotal
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

