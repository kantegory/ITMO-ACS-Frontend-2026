const TOKEN_KEY = 'tb_token';
const USER_KEY = 'tb_user';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function saveSession({ accessToken, user }) {
  localStorage.setItem(TOKEN_KEY, accessToken);
  saveUser(user);
}

export function saveUser(user) {
  const { password, ...safe } = user;
  localStorage.setItem(USER_KEY, JSON.stringify(safe));
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isAuthenticated() {
  return Boolean(getToken() && getUser());
}

// Закрытые страницы: без токена отправляем на вход и возвращаем обратно после него.
export function requireAuth() {
  if (!isAuthenticated()) {
    window.location.replace(`login.html?next=${encodeURIComponent(location.pathname + location.search)}`);
    return null;
  }
  return getUser();
}
