import axios from 'axios';

// Determine API URL based on environment
const getAPIBaseURL = () => {
  // For production (Netlify) - use environment variable
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // For local development
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:5000/api';
  }
  
  // For production without env variable, try to guess from current domain
  const currentOrigin = window.location.origin;
  if (currentOrigin.includes('netlify.app')) {
    // If frontend is on Netlify, backend might be on Heroku/Railway
    return 'https://your-cravecrew-api.herokuapp.com/api';
  }
  
  return '/api'; // Fallback to relative path
};

const API_BASE_URL = getAPIBaseURL();

console.log('🌐 API Configuration:');
console.log('   Environment:', process.env.NODE_ENV);
console.log('   API Base URL:', API_BASE_URL);
console.log('   REACT_APP_API_URL:', process.env.REACT_APP_API_URL);

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Test API connection
export const testAPIConnection = async () => {
  try {
    const response = await api.get('/health');
    console.log('✅ API Connection Test:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ API Connection Test Failed:', error.message);
    return { 
      success: false, 
      error: error.message,
      details: 'Make sure your backend is deployed and REACT_APP_API_URL is set correctly'
    };
  }
};

// API endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const kitchensAPI = {
  getAll: (filters = {}) => api.get('/kitchens', { params: filters }),
  getById: (id) => api.get(`/kitchens/${id}`),
  create: (data) => api.post('/kitchens', data),
  update: (id, data) => api.put(`/kitchens/${id}`, data),
  getMenu: (kitchenId) => api.get(`/kitchens/${kitchenId}/menu`),
};

export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my-orders'),
  getChefOrders: () => api.get('/orders/chef/orders'),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
};

export default api;