import axios from 'axios';

const client = axios.create({ baseURL: '/api', timeout: 10000 });

async function request(config) {
  try {
    const { data } = await client.request(config);
    return data;
  } catch (error) {
    if (axios.isCancel(error)) throw error;
    const message = error.response
      ? error.response.data?.message || 'Не удалось получить данные с сервера. Попробуйте ещё раз.'
      : 'Сервер недоступен. Проверьте подключение и попробуйте ещё раз.';
    throw Object.assign(new Error(message), { status: error.response?.status });
  }
}

export const bookingApi = {
  restaurants: signal => request({ url: '/restaurants', signal }),
  restaurant: (id, signal) => request({ url: '/restaurants/' + encodeURIComponent(id), signal }),
  currentUser: () => request({ url: '/auth/me' }),
  register: data => request({ method: 'post', url: '/auth/register', data }),
  login: data => request({ method: 'post', url: '/auth/login', data }),
  logout: () => request({ method: 'post', url: '/auth/logout' }),
  bookings: signal => request({ url: '/bookings', signal }),
  book: data => request({ method: 'post', url: '/bookings', data }),
};
