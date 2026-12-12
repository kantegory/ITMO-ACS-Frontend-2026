const bookingApi = (() => {
  async function request(path, { method = 'GET', body } = {}) {
    let response;
    try {
      response = await fetch('api/' + path, {
        method,
        credentials: 'same-origin',
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      throw new Error('Сервер недоступен. Проверьте подключение и попробуйте ещё раз.');
    }

    if (response.status === 204) return null;
    const data = await response.json().catch(() => null);
    if (!response.ok || data === null) {
      const error = new Error(data?.message || 'Не удалось получить данные с сервера. Попробуйте ещё раз.');
      error.status = response.status;
      throw error;
    }
    return data;
  }

  async function currentUser() {
    try {
      return await request('auth/me');
    } catch (error) {
      if (error.status === 401) return null;
      throw error;
    }
  }

  return {
    currentUser,
    restaurants: () => request('restaurants'),
    restaurant: id => request('restaurants/' + encodeURIComponent(id)),
    register: body => request('auth/register', { method: 'POST', body }),
    login: body => request('auth/login', { method: 'POST', body }),
    logout: () => request('auth/logout', { method: 'POST' }),
    bookings: () => request('bookings'),
    book: body => request('bookings', { method: 'POST', body }),
  };
})();
