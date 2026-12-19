import axios from 'axios';

const TOKEN_KEY = 'tb_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Бэкенд отвечает {"error": "..."} на английском, переводим для пользователя.
const MESSAGES = {
  'invalid email or password': 'Неверный email или пароль',
  'email already registered': 'Этот email уже зарегистрирован',
  'email must be valid, name required, password >= 6 chars': 'Проверьте email, имя и пароль (не короче 6 символов)',
  'no free tables for this time': 'На это время нет свободных столиков',
  'guests must be 1..20 and starts_at in the future': 'Гостей от 1 до 20, время — в будущем',
  'booking already cancelled': 'Бронь уже отменена',
  'restaurant not found': 'Ресторан не найден',
  'booking not found': 'Бронь не найдена',
  'restaurant-service unavailable': 'Сервис ресторанов временно недоступен',
};

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
  timeout: 10000,
});

http.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Колбэк на 401 ставит стор авторизации, чтобы http.js не зависел от Pinia и роутера.
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

http.interceptors.response.use(
  (response) => response,
  (error) => {
    // Нет ответа или прокси nginx не достучался до бэкенда.
    if (!error.response || [502, 504].includes(error.response.status)) {
      return Promise.reject(new Error('Бэкенд недоступен. Запустите docker compose в репозитории table-booking'));
    }
    const { status, data } = error.response;
    if (status === 401 && tokenStorage.get()) onUnauthorized();
    const text = data?.error ?? (status === 404 ? 'Не найдено' : error.message);
    const err = new Error(MESSAGES[text] ?? text);
    err.status = status;
    return Promise.reject(err);
  },
);
