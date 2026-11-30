import axios from 'axios';
import { supabase } from './supabase';

// Resolve API base URL from Bun public env, window.__env__, or default to http://localhost:3001
const API_URL =
  (typeof process !== 'undefined' && process.env?.BUN_PUBLIC_API_URL) ||
  (typeof window !== 'undefined' && window.__env__?.BUN_PUBLIC_API_URL) ||
  'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Automatically attach the current Supabase access token as a Bearer token
api.interceptors.request.use(
  async (config) => {
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('Axios interceptor: failed to fetch Supabase token', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for consistent error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred with the API';
    console.error(`API Error [${error.config?.url}]:`, message);
    return Promise.reject(new Error(message));
  }
);

export default api;
