import api from './axios';

export const ordersAPI = {
  // Create order from cart
  createOrder: async (addressData) => {
    const response = await api.post('/orders', addressData);
    return response.data;
  },

  // Get order by ID
  getOrder: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },

  // Get all orders for current user
  getMyOrders: async () => {
    const response = await api.get('/orders');
    return response.data;
  }
};
