import api from './axios';

export const adminAPI = {
  // Get admin statistics
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  // Get all orders with optional filtering
  getOrders: async (status = null, startDate = null, endDate = null) => {
    let url = '/admin/orders';
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    if (params.toString()) {
      url += '?' + params.toString();
    }
    
    const response = await api.get(url);
    return response.data;
  },

  // Get delivery partners
  getDeliveryPartners: async () => {
    const response = await api.get('/admin/delivery-partners');
    return response.data;
  },

  // Get all orders (alias for backward compatibility)
  getAllOrders: async (status = null) => {
    let url = '/admin/orders';
    if (status && status !== 'ALL') {
      url += `?status=${status}`;
    }
    const response = await api.get(url);
    return response.data;
  },

  // Assign order to delivery partner
  assignOrder: async (orderId, deliveryPartnerId) => {
    const response = await api.put(`/admin/orders/${orderId}/assign`, {
      deliveryPartnerId: parseInt(deliveryPartnerId)
    });
    return response.data;
  }
};
