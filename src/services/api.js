import axios from 'axios';

// Resolve API base URL for dev and production environments
const resolveApiBaseUrl = () => {
  // 1) Runtime-injected (highest precedence)
  if (typeof window !== 'undefined' && window.__API_BASE_URL__) {
    return window.__API_BASE_URL__;
  }

  // 2) Vite environment variable
  if (typeof import !== 'undefined' && import.meta && import.meta.env && import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  // 3) Derive from browser location
  if (typeof window !== 'undefined' && typeof window.location !== 'undefined') {
    try {
      const { origin, hostname } = new URL(window.location.href);
      const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';

      // Local dev: assume backend on port 3000
      if (isLocalhost) {
        return 'http://localhost:3000/api';
      }

      // Production: use same-origin relative path
      return `${origin}/api`;
    } catch (_) {
      // Fallback to relative path if URL parsing fails
      return '/api';
    }
  }

  // 4) SSR/unknown env fallback
  return 'http://localhost:3000/api';
};

// Create axios instance
const API = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 15000,
});

// Request interceptor to add auth token
API.interceptors.request.use(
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

// Response interceptor to handle auth errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthRoute = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register') || requestUrl.includes('/auth/profile');

    if (status === 401 && !isAuthRoute) {
      // Token is invalid or expired; avoid interfering with explicit auth flows
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => API.post('/auth/register', userData),
  login: (credentials) => API.post('/auth/login', credentials),
  getProfile: () => API.get('/auth/profile'),
};

// Children API
export const childrenAPI = {
  getAll: () => API.get('/children'),
  getById: (id) => API.get(`/children/${id}`),
  create: (childData) => API.post('/children', childData),
  update: (id, childData) => API.put(`/children/${id}`, childData),
  delete: (id) => API.delete(`/children/${id}`),
};

// Utility functions
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
};

export const getAuthToken = () => {
  return localStorage.getItem('token');
};

export const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export default API;