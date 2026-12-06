import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../api/cart';
import { useAuth } from './AuthContext';

const EMPTY_CART = {
  items: [],
  subtotal: 0,
  totalItems: 0
};

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    if (!user || user.role !== 'USER') {
      setCart(EMPTY_CART);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await cartAPI.getCart();
      setCart(data || EMPTY_CART);
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403 || status === 404) {
        console.log('[CartContext] Cart endpoint returned', status, '- initializing empty cart');
      } else {
        console.warn('[CartContext] Unexpected error fetching cart:', {
          status,
          message: err.message
        });
      }
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Reload cart whenever authenticated customer changes; clear on logout or non-USER role
  useEffect(() => {
    if (authLoading) return;
    fetchCart();
  }, [authLoading, fetchCart]);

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
      setCart(EMPTY_CART);
    } catch (err) {
      console.error('[CartContext] Error clearing cart:', err);
    }
  };

  const value = {
    cart,
    loading,
    refreshCart: fetchCart,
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

