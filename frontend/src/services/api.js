import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach the JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token is rejected/expired anywhere in the app, log the user out
// and send them back to the login screen.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getProfile: () => api.get("/auth/profile"),
  updateProfile: (data) => api.put("/auth/profile", data),
};

export const predictionAPI = {
  predict: (data) => api.post("/predict", data),
  getHistory: (page = 1, limit = 10) => api.get(`/predict/history?page=${page}&limit=${limit}`),
};

export const adminAPI = {
  uploadDataset: (formData) =>
    api.post("/admin/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  trainModel: () => api.post("/admin/train"),
  getModels: () => api.get("/admin/models"),
  getUsers: () => api.get("/admin/users"),
  getAllPredictions: (page = 1, limit = 20) =>
    api.get(`/admin/predictions?page=${page}&limit=${limit}`),
};

export default api;
