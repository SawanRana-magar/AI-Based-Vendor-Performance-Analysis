// ========================================
// API Service - Axios configuration
// Centralizes all HTTP calls to the backend
// ========================================

import axios from "axios";

// Base URL for backend
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000",
});

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ========== AUTH ==========
export const loginUser = (data) => API.post("/auth/login", data);
export const registerUser = (data) => API.post("/auth/signup", data);

// ========== VENDORS ==========
export const getAllVendors = () => API.get("/vendor/all");
export const addVendor = (data) => API.post("/vendor/add", data);
export const updateVendor = (id, data) => API.put(`/vendor/${id}`, data);
export const deleteVendor = (id) => API.delete(`/vendor/${id}`);
export const getDashboardStats = () => API.get("/vendor/stats");

// ========== ML ==========
export const predictVendor = (data) => API.post("/ml/predict", data);
export const getRecommendation = () => API.get("/ml/recommend");
export const getHealth = () => API.get("/health");
export const getModelStatus = () => API.get("/ml/status");
export const retrainModels = () => API.post("/ml/retrain");
export const importDataset = () => API.post("/ml/dataset/import");

export default API;
