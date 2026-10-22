import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Attach Authorization Bearer token to all outgoing requests if logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const itemService = {
  // Get all items with optional filters
  async getItems(params = {}) {
    const response = await api.get('/items', { params });
    return response.data;
  },

  // Get item by ID
  async getItemById(id) {
    const response = await api.get(`/items/${id}`);
    return response.data;
  },

  // Create new report
  async createItem(itemData) {
    const response = await api.post('/items', itemData);
    return response.data;
  },

  // Update item
  async updateItem(id, updateData) {
    const response = await api.patch(`/items/${id}`, updateData);
    return response.data;
  },

  // Delete item
  async deleteItem(id) {
    const response = await api.delete(`/items/${id}`);
    return response.data;
  },

  // Upload image to Cloudinary via backend
  async uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};

export default itemService;
