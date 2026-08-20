import axios from 'axios';

// API base URL - uses environment variable or defaults to localhost:5000/api
// For Google OAuth redirect, we need the full server URL (not relative)
const rawApiUrl = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').trim().replace(/\/+$/, '');
export const API_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

// Full server base URL for OAuth redirects (strips /api suffix for window.location redirects)
export const SERVER_URL = API_URL.replace(/\/api$/, '');

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('rbac_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle HTTP status codes globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      return Promise.reject({
        status: error.response.status,
        data: error.response.data,
        message: error.response.data?.message || 'An API error occurred',
      });
    }
    return Promise.reject({
      status: 500,
      data: null,
      message: error.message || 'Network Error: Cannot connect to server',
    });
  }
);

export default api;
