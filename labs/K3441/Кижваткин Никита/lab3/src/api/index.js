import { http } from './http';

// Методы Go-бэкенда table-booking (gateway /api/*); ответы приводятся к модели фронтенда.

function currentUser() {
  try {
    return JSON.parse(localStorage.getItem('tb_user'));
  } catch {
    return null;
  }
}

function toUser(u) {
  return {
    id: u.id, email: u.email, name: u.name, phone: u.phone, role: u.role, createdAt: u.created_at,
  };
}

function toSession(data) {
  return { accessToken: data.access_token, user: toUser(data.user) };
}

// Фото в бэкенде — пути к файлам, которых у фронтенда нет, поэтому рисуем обложки по кухне.
function toRestaurant(r) {
  return { ...r, photos: [r.cuisine] };
}

function toReview(r, restaurantId) {
  const me = currentUser();
  return {
    id: r.id,
    restaurantId,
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
    userId: b.user_id,
    restaurantId: b.restaurant_id,
    restaurantName: b.restaurant_name,
    startsAt: b.starts_at,
    guests: b.guests,
    comment: b.comment,
    status: b.status,
    createdAt: b.created_at,
  };
}

function compare(field, order) {
  const dir = order === 'desc' ? -1 : 1;
  return (a, b) => (a[field] > b[field] ? dir : a[field] < b[field] ? -dir : 0);
}

export const restaurantsApi = {
  // Фильтры и сортировка выполняются на бэкенде; несколько кухонь передаются через запятую.
  async search({ q, cuisines, city, price, sort }) {
    const params = { limit: 100, sort };
    if (cuisines.length) params.cuisine = cuisines.join(',');
    if (city) params.city = city;
    if (price) params.price = price;
    if (q) params.q = q;
    const { data } = await http.get('/api/restaurants', { params });
    return data.items.map(toRestaurant);
  },
  async get(id) {
    const { data } = await http.get(`/api/restaurants/${id}`);
    return {
      ...toRestaurant(data.restaurant),
      menuItems: data.menu,
      reviews: data.reviews.map((r) => toReview(r, id)),
    };
  },
};

export const reviewsApi = {
  async create({ restaurantId, rating, text }) {
    const { data } = await http.post(`/api/restaurants/${restaurantId}/reviews`, { rating, text });
    const me = currentUser();
    return toReview({ ...data, user_id: me?.id, created_at: new Date().toISOString() }, restaurantId);
  },
};

export const authApi = {
  async login(credentials) {
    const { data } = await http.post('/api/auth/login', credentials);
    return toSession(data);
  },
  async register({ email, name, phone, password }) {
    const { data } = await http.post('/api/auth/register', {
      email, name, phone, password,
    });
    return toSession(data);
  },
  async getUser() {
    const { data } = await http.get('/api/auth/me');
    return toUser(data);
  },
  async updateUser({ name, phone }) {
    const { data } = await http.patch('/api/auth/me', { name, phone });
    return toUser(data);
  },
};

export const bookingsApi = {
  async list() {
    const { data } = await http.get('/api/bookings');
    return data.items.map(toBooking).sort(compare('startsAt', 'desc'));
  },
  // Форма отдаёт локальное время, бэкенд ждёт RFC3339.
  async create({
    restaurantId, startsAt, guests, comment,
  }) {
    const { data } = await http.post('/api/bookings', {
      restaurant_id: restaurantId,
      starts_at: new Date(startsAt).toISOString(),
      guests,
      comment,
    });
    return toBooking(data);
  },
  async cancel(id) {
    const { data } = await http.post(`/api/bookings/${id}/cancel`);
    return toBooking(data);
  },
};
