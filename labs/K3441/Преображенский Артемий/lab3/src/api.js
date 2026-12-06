import axios from 'axios';
import { ref } from 'vue';

const key = 'bat-go-session-v1';
function readSession() {
  try {
    const value = JSON.parse(sessionStorage.getItem(key));
    return value?.token && value.user?.id ? value : null;
  } catch {
    return null;
  }
}
export const session = ref(readSession());
const client = axios.create({ baseURL: '/api', timeout: 12000 });

function logout() {
  session.value = null;
  sessionStorage.removeItem(key);
}

async function request(path, { method = 'GET', data, params, auth = true } = {}) {
  try {
    const response = await client.request({
      url: path,
      method,
      data,
      params,
      headers: auth && session.value ? { Authorization: `Bearer ${session.value.token}` } : {},
    });
    return response.data;
  } catch (cause) {
    const status = cause.response?.status;
    const messages = {
      400: 'Проверьте введенные данные.',
      401: auth ? 'Войдите в аккаунт, чтобы продолжить.' : 'Неверная почта или пароль.',
      403: 'Недостаточно прав для этого действия.',
      404: 'Запись не найдена.',
      409:
        path === '/auth/register'
          ? 'Пользователь с такой почтой или телефоном уже зарегистрирован.'
          : path.endsWith('/reviews')
            ? 'Вы уже оставили отзыв об этом ресторане.'
            : 'Столик уже занят на выбранное время.',
      500: 'Бэкенд недоступен. Проверьте, что сервисы запущены.',
      502: 'Бэкенд недоступен. Проверьте, что сервисы запущены.',
      503: 'Сервис временно недоступен. Повторите запрос.',
    };
    if (status === 401 && auth) logout();
    const error = new Error(
      messages[status] || 'Не удалось связаться с сервером. Повторите запрос.',
    );
    error.status = status;
    throw error;
  }
}

async function signIn(path, data) {
  const value = await request(path, { method: 'POST', data, auth: false });
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('Не удалось сохранить вход. Разрешите хранение данных для сайта.');
  }
  session.value = value;
  return value.user;
}

const restaurantPath = (id) => `/restaurants/${encodeURIComponent(id)}`;

export const api = {
  getSession: () => session.value,
  logout,
  login: (data) => signIn('/auth/login', data),
  register: (data) => signIn('/auth/register', data),
  me: () => request('/auth/me'),
  restaurants: async (params) => (await request('/restaurants/', { params })).restaurants || [],
  restaurant: async (id) => (await request(`${restaurantPath(id)}/`)).restaurant,
  menu: async (id) => (await request(`${restaurantPath(id)}/menu`)).Items || [],
  reviews: async (id) =>
    (await request(`${restaurantPath(id)}/reviews`)).Items || [],
  createReview: async (id, data) =>
    (await request(`${restaurantPath(id)}/reviews`, { method: 'POST', data })).Review,
  tables: async (id) =>
    (await request(`${restaurantPath(id)}/tables`)).Items || [],
  table: async (id, table) =>
    (await request(`${restaurantPath(id)}/tables/${encodeURIComponent(table)}`))
      .table,
  availability: async (id, table, start, end) =>
    (
      await request(
        `${restaurantPath(id)}/tables/${encodeURIComponent(table)}/availability`,
        { params: { start_time: start, end_time: end } },
      )
    ).Available,
  bookings: async () => (await request('/me/bookings')).Bookings || [],
  createBooking: async (data) => (await request('/bookings', { method: 'POST', data })).Booking,
  cancelBooking: (id) => request(`/me/bookings/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
