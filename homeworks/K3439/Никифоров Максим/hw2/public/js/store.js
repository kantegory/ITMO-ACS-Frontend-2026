// Все запросы к JSON Server проходят через эту функцию.
async function request(path, method = "GET", data) {
  const headers = { "Content-Type": "application/json" };
  const token = sessionStorage.getItem("token");
  if (token) headers.Authorization = "Bearer " + token;

  const response = await fetch(path, {
    method,
    headers,
    body: JSON.stringify(data),
  });

  if (response.status === 404) throw Error("Вакансия не найдена.");
  if (!response.ok) {
    if (path === "/login") throw Error("Проверьте почту и пароль.");
    if (path === "/register") throw Error("Проверьте данные. Возможно, почта уже занята.");
    throw Error("Не удалось выполнить запрос.");
  }
  return response.json();
}

// После входа и регистрации сервер возвращает пользователя и токен.
async function signIn(path, data) {
  const result = await request(path, "POST", data);
  sessionStorage.setItem("token", result.accessToken);
  sessionStorage.setItem("userId", result.user.id);
  return result.user;
}

export const store = {
  register: (data) => signIn("/register", data),
  login: (data) => signIn("/login", data),

  logout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("userId");
  },

  current() {
    const id = sessionStorage.getItem("userId");
    if (!id) return null;
    return request("/users/" + id);
  },

  saveResume(resume) {
    const id = sessionStorage.getItem("userId");
    return request("/users/" + id, "PATCH", { resume });
  },

  list: () => request("/jobs"),
  get: (id) => request("/jobs/" + id),

  saveJob(job, id) {
    if (id) return request("/jobs/" + id, "PATCH", job);
    return request("/jobs", "POST", job);
  },

  remove: (id) => request("/jobs/" + id, "DELETE"),
};
