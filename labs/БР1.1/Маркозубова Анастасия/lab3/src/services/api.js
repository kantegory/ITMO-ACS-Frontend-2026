import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("finderjobs-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const body = error.response?.data;
    const fallback = error.response
      ? "Не удалось выполнить запрос."
      : "Сервер недоступен. Проверьте подключение и повторите попытку.";
    const messages = {
      "Cannot find user": "Пользователь не найден.",
      "Incorrect password": "Неверный пароль.",
      "Email already exists": "Этот email уже зарегистрирован.",
    };
    const text = typeof body === "string" ? body : body?.message;
    error.message = messages[text] || text || fallback;
    if (
      error.response?.status === 401 &&
      !/\/(login|register)$/.test(error.config.url)
    ) {
      localStorage.removeItem("finderjobs-token");
      window.dispatchEvent(new Event("session-expired"));
    }
    return Promise.reject(error);
  },
);
