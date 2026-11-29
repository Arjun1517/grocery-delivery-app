import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Global error handling — only redirect on 401 for non-auth endpoints
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    // Don't redirect on 401 from cart (called on mount before auth resolves)
    // Don't redirect if already on a login page
    const isLoginPage = window.location.pathname.includes('/login');
    const isCartEndpoint = url.includes('/cart');
    const isAuthEndpoint = url.includes('/auth');

    if (status === 401 && !isLoginPage && !isCartEndpoint && !isAuthEndpoint) {
      const userStr = localStorage.getItem('user');
      let role = 'USER';
      try { role = JSON.parse(userStr)?.role || 'USER'; } catch {}

      localStorage.removeItem('token');
      localStorage.removeItem('user');

      window.location.href = role === 'SELLER' ? '/seller/login' : '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
