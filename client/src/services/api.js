import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      const hadToken = !!localStorage.getItem('token');
      localStorage.removeItem('token');
      // Only redirect if the user had a valid session that expired.
      // Do NOT redirect on login attempts (no token = just a failed login).
      if (hadToken) {
        const path = window.location.pathname.startsWith('/dashboard')
          ? '/employee/login'
          : '/login';
        window.location.href = path;
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  post: (endpoint, data) => api.post(endpoint, data),
  get: (endpoint) => api.get(endpoint),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Shop API
export const shopAPI = {
  getShops: (params) => api.get('/shops', { params }),
  getShop: (id) => api.get(`/shops/${id}`),
  getShopCategories: () => api.get('/shops/categories'),
  getCities: () => api.get('/shops/cities'),
  getShopMeals: (shopId, params) => api.get(`/shops/${shopId}/meals`, { params }),
  createShop: (data) => api.post('/shops', data),
  updateShop: (id, data) => api.patch(`/shops/${id}`, data),
  addMeal: (shopId, data) => api.post(`/shops/${shopId}/meals`, data),
  updateMeal: (shopId, mealId, data) => api.patch(`/shops/${shopId}/meals/${mealId}`, data),
  deleteMeal: (shopId, mealId) => api.delete(`/shops/${shopId}/meals/${mealId}`),
};

// Order API
export const orderAPI = {
  createOrder: (data) => api.post('/orders', data),
  getOrders: (params) => api.get('/orders/my-orders', { params }),
  getOrder: (id) => api.get(`/orders/${id}`),
  trackOrder: (id) => api.get(`/orders/${id}/track`),
  getShopOrders: (shopId, params) => api.get(`/orders/shop/${shopId}`, { params }),
  updateOrderStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
};

// Customer API
export const customerAPI = {
  getProfile: () => api.get('/customers/profile'),
  updateProfile: (data) => api.patch('/customers/profile', data),
  getFavorites: () => api.get('/customers/favorites'),
  addToFavorites: (data) => api.post('/customers/favorites', data),
  removeFromFavorites: (mealId) => api.delete(`/customers/favorites/${mealId}`),
  addReview: (data) => api.post('/customers/reviews', data),
  getReviews: () => api.get('/customers/reviews'),
  searchMeals: (params) => api.get('/customers/search/meals', { params }),
};

// Employee API
export const employeeAPI = {
  getShopEmployees: (shopId) => api.get(`/employees/shop/${shopId}`),
  addEmployee: (shopId, data) => api.post(`/employees/shop/${shopId}`, data),
  updateEmployee: (shopId, employeeId, data) => api.patch(`/employees/shop/${shopId}/${employeeId}`, data),
  deleteEmployee: (shopId, employeeId) => api.delete(`/employees/shop/${shopId}/${employeeId}`),
  getJobTitles: (params) => api.get('/employees/job-titles', { params }),
  getDeliveryManOrders: () => api.get('/employees/delivery/orders'),
  updateDeliveryStatus: (orderId, data) => api.patch(`/employees/delivery/orders/${orderId}/status`, data),
};

// Tracking API
export const trackingAPI = {
  addTrackingPoint: (orderId, data) => api.post(`/tracking/orders/${orderId}`, data),
  getOrderTracking: (orderId) => api.get(`/tracking/orders/${orderId}`),
  getDeliveryManLocation: (orderId) => api.get(`/tracking/orders/${orderId}/location`),
  getActiveDeliveries: () => api.get('/tracking/active-deliveries'),
  getDeliveryRoute: () => api.get('/tracking/route'),
};

// Payment API
export const paymentAPI = {
  getConfig: () => api.get('/payments/config'),
  createIntent: (amount) => api.post('/payments/create-intent', { amount }),
};

// Contact API
export const contactAPI = {
  send: (data) => api.post('/contact', data),
  getAll: () => api.get('/contact'),
  markRead: (id) => api.patch(`/contact/${id}/read`),
  delete: (id) => api.delete(`/contact/${id}`),
};

// Upload API
export const uploadAPI = {
  uploadMealImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/upload/meal-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
