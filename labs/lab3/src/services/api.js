import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("careerly-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getJobs = () => api.get("/jobs").then(({ data }) => data);
export const getJob = (id) => api.get(`/jobs/${id}`).then(({ data }) => data);
export const login = (credentials) =>
  api.post("/login", credentials).then(({ data }) => data);
export const register = (details) =>
  api.post("/register", details).then(({ data }) => data);
export const getApplications = (params = {}) =>
  api.get("/applications", { params }).then(({ data }) => data);
export const applyForJob = (application) =>
  api.post("/applications", application).then(({ data }) => data);
export const createJob = (job) =>
  api.post("/jobs", job).then(({ data }) => data);
export const apiError = (error) => {
  const responseMessage = error.response?.data?.message;
  const responseError = error.response?.data?.error;
  return (
    responseMessage ||
    responseError ||
    error.message ||
    "Не удалось выполнить запрос."
  );
};
export default api;
