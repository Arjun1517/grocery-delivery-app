import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../api/cart';
import { authAPI } from '../api/auth';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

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
  const { user, loading: authLoading, logout } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCart = useCallback(async () => {
    // Unauthenticated users and SELLER accounts do not have customer carts
    if (!user || user.role !== 'USER') {
      setCart(EMPTY_CART);
      setError(null);
      setLoading(false);
      return;
    }

    // Expired or missing token should not trigger an unauthenticated /cart request
    if (!authAPI.isTokenValid()) {
      console.warn('[CartContext] Stored JWT is missing or expired — clearing stale session');
      logout();
      setCart(EMPTY_CART);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await cartAPI.getCart();
      setCart(data || EMPTY_CART);
    } catch (err) {
      const status = err.response?.status;
      const serverMsg = err.response?.data?.message || err.message;

      if (status === 401) {
        console.warn('[CartContext] Session rejected (401):', serverMsg);
        setError('Session expired. Please sign in again.');
      } else if (status === 403) {
        // Genuine authorization failure for an authenticated USER — never treat as normal
        console.error('[CartContext] Authorization failure (403) fetching cart:', serverMsg);
        const msg = serverMsg || 'Not authorized to access cart (403)';
        setError(msg);
        toast.error(msg);
      } else {
        console.error('[CartContext] Error fetching cart:', { status, message: serverMsg });
        setError(serverMsg || 'Failed to load cart');
      }
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [user, logout]);

  // Reload cart whenever authenticated customer changes; clear on logout or non-USER role
  useEffect(() => {
    if (authLoading) return;
    fetchCart();
  }, [authLoading, fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      const data = await cartAPI.addToCart(productId, quantity);
      setCart(data);
      setError(null);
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
      setError(null);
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
      setError(null);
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
      setError(null);
    } catch (err) {
      console.error('[CartContext] Error clearing cart:', err);
    }
  };

  const value = {
    cart,
    loading,
    error,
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

