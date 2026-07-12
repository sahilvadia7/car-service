import axios from 'axios';
import { useAuthStore } from '../stores/authStore';
import { useToastStore } from '../stores/toastStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5050/api/v1',
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => {
    // Show success toasts for non-GET mutations if needed
    if (['post', 'put', 'patch', 'delete'].includes(response.config.method || '') && response.status < 300) {
      const message = response.data?.message;
      if (message) useToastStore.getState().addToast(message, 'success');
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 & Refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      const isAuthEndpoint = originalRequest.url?.includes('/auth/me') ||
                             originalRequest.url?.includes('/auth/refresh') ||
                             originalRequest.url?.includes('/auth/login') ||
                             originalRequest.url?.includes('/auth/logout');

      if (isAuthEndpoint) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => api(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        isRefreshing = false;
        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        processQueue(refreshError);
        const wasAuthed = useAuthStore.getState().isAuthenticated;
        useAuthStore.getState().logout();
        if (wasAuthed) {
          useToastStore.getState().addToast('Session expired. Please log in again.', 'error');
        }
        return Promise.reject(refreshError);
      }
    }

    // Global Error Notification
    let message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
      message += ': ' + error.response.data.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
    }
    
    // Don't toast for cancelled requests or 401s (handled above)
    if (!axios.isCancel(error) && error.response?.status !== 401) {
      useToastStore.getState().addToast(message, 'error');
    }

    return Promise.reject(error);
  }
);

export default api;
