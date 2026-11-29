import axios from 'axios';

// Determine API base URL based on environment
// Production: Use relative path /api (served from same origin)
// Development: Use http://localhost:8080/api
const getApiBaseUrl = () => {
  // Check if running in development (Vite dev server on localhost:5173)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:8080/api';
  }
  
  // In production (any other hostname), use relative /api URL
  // This works on Render, local deployments, etc.
  return '/api';
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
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
