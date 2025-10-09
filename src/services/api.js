import axios from 'axios';

// Create axios instance with configurable base URL
// Priority: VITE_API_BASE_URL -> window.__API_BASE_URL__ -> detect dev -> '/api'
let resolvedBaseURL = '/api';
try {
  const envBase = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) || null;
  const windowBase = (typeof window !== 'undefined' && window.__API_BASE_URL__) || null;
  if (envBase) {
    resolvedBaseURL = envBase;
  } else if (windowBase) {
    resolvedBaseURL = windowBase;
  } else if (typeof window !== 'undefined') {
    const { origin } = window.location || {};
    const isViteDev = origin?.includes('localhost:5173') || origin?.includes('127.0.0.1:5173') || origin?.includes('localhost:4173');
    if (isViteDev) {
      resolvedBaseURL = 'http://localhost:3000/api';
    }
  }
} catch (_) {
  // keep default
}

const API = axios.create({
  baseURL: resolvedBaseURL,
  timeout: 10000,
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
    if (error.response?.status === 401) {
      // Token is invalid or expired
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