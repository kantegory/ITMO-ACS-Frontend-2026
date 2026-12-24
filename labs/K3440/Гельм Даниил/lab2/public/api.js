function currentSession() {
  return JSON.parse(sessionStorage.getItem('stolik-session') || 'null');
}

function rubles(price) {
  return price.toLocaleString('ru-RU') + ' ₽';
}

async function api(path, data) {
  const headers = {};
  const session = currentSession();

  if (data) headers['Content-Type'] = 'application/json';
  if (session) headers.Authorization = 'Bearer ' + session.accessToken;

  const response = await fetch('/api' + path, {
    method: data ? 'POST' : 'GET',
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });

  if (response.status === 401 && session) {
    sessionStorage.removeItem('stolik-session');
  }
  if (!response.ok) {
    const error = new Error('Ошибка запроса');
    error.status = response.status;
    throw error;
  }

  return response.json();
}
