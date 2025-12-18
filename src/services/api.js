import axios from 'axios';

const API_BASE = 'https://fakestoreapi.com';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// set token if present
api.setAuthToken = (token) => {
  if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  else delete api.defaults.headers.common['Authorization'];
};

// CRUD helpers for products
export const getProducts = () => api.get('/products')
export const getProduct = (id) => api.get(`/products/${id}`)
export const createProduct = (data) => api.post('/products', data)
export const updateProduct = (id, data) => api.put(`/products/${id}`, data)
export const deleteProduct = (id) => api.delete(`/products/${id}`)

// Carts endpoints
export const getCarts = () => api.get('/carts')
export const getCart = (id) => api.get(`/carts/${id}`)
export const createCart = (data) => api.post('/carts', data)
export const updateCart = (id, data) => api.put(`/carts/${id}`, data)
export const deleteCart = (id) => api.delete(`/carts/${id}`)

// Users endpoints
export const getUsers = () => api.get('/users')
export const getUser = (id) => api.get(`/users/${id}`)
export const createUser = (data) => api.post('/users', data)
export const updateUser = (id, data) => api.put(`/users/${id}`, data)
export const deleteUser = (id) => api.delete(`/users/${id}`)

export default api;
