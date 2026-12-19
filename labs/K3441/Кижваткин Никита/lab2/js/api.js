import { getToken, getUser, logout } from './auth.js';

// Gateway Go-бэкенда table-booking (docker compose up в репозитории бэкенда).
export const API_URL = 'http://localhost:8000';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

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

const UNAVAILABLE = 'Бэкенд недоступен. Запустите docker compose в репозитории table-booking';

export async function api(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, UNAVAILABLE);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && auth) {
      logout();
      window.location.href = `login.html?next=${encodeURIComponent(location.pathname + location.search)}`;
    }
    if ([502, 503, 504].includes(response.status) && !data?.error) throw new ApiError(response.status, UNAVAILABLE);
    const text = data?.error ?? response.statusText;
    throw new ApiError(response.status, MESSAGES[text] ?? text);
  }
  return data;
}

// Ответы бэкенда в snake_case приводим к модели страниц.

function toUser(u) {
  return {
    id: u.id, email: u.email, name: u.name, phone: u.phone, createdAt: u.created_at,
  };
}

function toSession(data) {
  return { accessToken: data.access_token, user: toUser(data.user) };
}

// Фото в бэкенде — пути к файлам, которых у фронтенда нет, поэтому рисуем обложку по кухне.
function toRestaurant(r) {
  return { ...r, photos: [r.cuisine] };
}

function toReview(r) {
  const me = getUser();
  return {
    id: r.id,
    userId: r.user_id,
    userName: me && me.id === r.user_id ? me.name || me.email : `Гость #${r.user_id}`,
    rating: r.rating,
    text: r.text,
    createdAt: r.created_at,
  };
}

function toBooking(b) {
  return {
    id: b.id,
    restaurantId: b.restaurant_id,
    restaurantName: b.restaurant_name,
    startsAt: b.starts_at,
    guests: b.guests,
    comment: b.comment,
    status: b.status,
  };
}

function compare(field, order) {
  const dir = order === 'desc' ? -1 : 1;
  return (a, b) => (a[field] > b[field] ? dir : a[field] < b[field] ? -dir : 0);
}

export const restaurantsApi = {
  // Фильтры и сортировка выполняются на бэкенде; несколько кухонь передаются через запятую.
  async search(filters) {
    const params = new URLSearchParams({ limit: 100, sort: filters.sort });
    if (filters.cuisines.length) params.set('cuisine', filters.cuisines.join(','));
    if (filters.city) params.set('city', filters.city);
    if (filters.price) params.set('price', filters.price);
    if (filters.q) params.set('q', filters.q);
    const { items } = await api(`/api/restaurants?${params}`);
    return items.map(toRestaurant);
  },
  async get(id) {
    const data = await api(`/api/restaurants/${id}`);
    return { ...toRestaurant(data.restaurant), menuItems: data.menu, reviews: data.reviews.map(toReview) };
  },
  async addReview(restaurantId, { rating, text }) {
    const data = await api(`/api/restaurants/${restaurantId}/reviews`, { method: 'POST', body: { rating, text }, auth: true });
    return toReview({ ...data, user_id: getUser().id, created_at: new Date().toISOString() });
  },
};

export const authApi = {
  async login(email, password) {
    return toSession(await api('/api/auth/login', { method: 'POST', body: { email, password } }));
  },
  async register(user) {
    return toSession(await api('/api/auth/register', { method: 'POST', body: user }));
  },
  async me() {
    return toUser(await api('/api/auth/me', { auth: true }));
  },
  async updateMe(patch) {
    return toUser(await api('/api/auth/me', { method: 'PATCH', body: patch, auth: true }));
  },
};

export const bookingsApi = {
  async list() {
    const { items } = await api('/api/bookings', { auth: true });
    return items.map(toBooking).sort(compare('startsAt', 'desc'));
  },
  // startsAt приходит из формы в локальном времени, бэкенд ждёт RFC3339.
  async create({
    restaurantId, startsAt, guests, comment,
  }) {
    const body = {
      restaurant_id: restaurantId, starts_at: new Date(startsAt).toISOString(), guests, comment,
    };
    return toBooking(await api('/api/bookings', { method: 'POST', body, auth: true }));
  },
  async cancel(id) {
    return toBooking(await api(`/api/bookings/${id}/cancel`, { method: 'POST', auth: true }));
  },
};
