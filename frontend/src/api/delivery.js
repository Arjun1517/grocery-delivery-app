import api from './axios';

export const deliveryAPI = {
  // Get delivery partner statistics
  getStats: async () => {
    const response = await api.get('/delivery/stats');
    return response.data;
  },

  // Get orders assigned to delivery partner
  getMyOrders: async (status = null) => {
    const url = status ? `/delivery/orders?status=${status}` : '/delivery/orders';
    const response = await api.get(url);
    return response.data;
  },

  // Get single order details
  getOrderById: async (orderId) => {
    const response = await api.get(`/delivery/orders/${orderId}`);
    return response.data;
  },

  // Update order status
  updateOrderStatus: async (orderId, status) => {
    const response = await api.put(`/delivery/orders/${orderId}/status`, { status });
    return response.data;
  },

  // Update delivery location
  updateLocation: async (orderId, latitude, longitude) => {
    const response = await api.post(`/delivery/orders/${orderId}/location`, {
      latitude,
      longitude
    });
    return response.data;
  },

  // Get current location for an order
  getLocation: async (orderId) => {
    const response = await api.get(`/delivery/orders/${orderId}/location`);
    return response.data;
  }
};
