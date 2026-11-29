import api from './axios';

export const cartAPI = {
  // Get current cart
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data;
  },

  // Add item to cart
  addToCart: async (productId, quantity) => {
    const response = await api.post('/cart', {
      productId,
      quantity
    });
    return response.data;
  },

  // Update item quantity
  updateQuantity: async (cartItemId, quantity) => {
    const response = await api.put(`/cart/${cartItemId}`, null, {
      params: { quantity }
    });
    return response.data;
  },

  // Remove item from cart
  removeFromCart: async (cartItemId) => {
    const response = await api.delete(`/cart/${cartItemId}`);
    return response.data;
  },

  // Clear entire cart
  clearCart: async () => {
    await api.delete('/cart');
  }
};
