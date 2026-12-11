const byId = (id) => document.getElementById(id);
const tokenKey = "fitness-lab2-jwt";
const userKey = "fitness-lab2-user-id";

async function api(endpoint, { method = "GET", body } = {}) {
  const token = sessionStorage.getItem(tokenKey);
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (body) headers["Content-Type"] = "application/json";
  const response = await fetch("/" + endpoint, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  });
  const result = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const error = new Error(typeof result === "string" ? result : result.message || "Ошибка сервера.");
    error.status = response.status;
    throw error;
  }
  return result;
}

const escape = (value) => String(value).replace(/[&<>"']/g, (char) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
);

let levels = {};
let types = {};
const metadata = (workout) =>
  [levels[workout.level_id], types[workout.workout_type_id], workout.duration_minutes + " мин"].join(" · ");

async function renderCatalog() {
  const grid = byId("workouts");
  if (!grid) return;
  const filters = byId("filters");
  const workouts = await api("workouts");

  function render() {
    const query = byId("query")?.value.trim().toLowerCase() || "";
    const level = Number(byId("level")?.value || 0);
    const type = Number(byId("type")?.value || 0);
    const duration = Number(byId("duration")?.value || 0);
    const matches = workouts.filter((workout) =>
      workout.title.toLowerCase().includes(query) &&
      (!level || workout.level_id === level) &&
      (!type || workout.workout_type_id === type) &&
      (!duration || workout.duration_minutes <= duration)
    );

    grid.innerHTML = matches.map((workout) => `
      <div class="col-md-4">
        <article class="panel workout-card h-100">
          <p class="eyebrow">${escape(metadata(workout))}</p>
          <h3>${escape(workout.title)}</h3>
          <p>${escape(workout.description)}</p>
          <a href="workout.html?id=${workout.id}" class="btn btn-outline-success"
            aria-label="Открыть тренировку: ${escape(workout.title)}">Открыть</a>
        </article>
      </div>
    `).join("");
    if (filters) byId("results").textContent = matches.length
      ? "Найдено: " + matches.length
      : "Тренировки не найдены.";
  }

  if (filters) {
    for (const [select, options] of [[byId("level"), levels], [byId("type"), types]]) {
      for (const [id, label] of Object.entries(options)) select.add(new Option(label, id));
    }
    filters.addEventListener("input", render);
    filters.addEventListener("reset", () => setTimeout(render, 0));
    filters.addEventListener("submit", (event) => event.preventDefault());
  }
  render();
}

async function renderWorkout() {
  const detail = byId("workout");
  if (!detail) return;
  const id = Number(new URLSearchParams(location.search).get("id"));
  const workout = id > 0 ? await api("workouts/" + id).catch((error) => {
    if (error.status !== 404) throw error;
    return null;
  }) : null;
  if (!workout) {
    detail.innerHTML = '<h1>Тренировка не найдена</h1><a href="search.html">К списку тренировок</a>';
    return;
  }

  document.title = workout.title + " — Fitness Platform";
  detail.innerHTML = `
    <a href="search.html">Все тренировки</a>
    <h1 class="mt-3">${escape(workout.title)}</h1>
    <p class="eyebrow">${escape(metadata(workout))}</p>
    <p>${escape(workout.description)}</p>
    <section class="panel mb-3">
      <h2>Порядок упражнений</h2>
      <p>Начните с лёгкой разминки. Выполняйте движения в комфортном темпе и отдыхайте между упражнениями.</p>
      <ol>${workout.exercises.map((exercise) => "<li>" + escape(exercise) + "</li>").join("")}</ol>
    </section>
    <section class="panel mb-3">
      <h2>Пример видеоразминки</h2>
      <div class="ratio ratio-16x9 video">
        <iframe src="https://www.youtube-nocookie.com/embed/R0mMyV5OtcM"
          title="Видеоразминка" loading="lazy" allowfullscreen></iframe>
      </div>
    </section>
    <button id="complete" class="btn btn-success">Отметить выполненной</button>
    <p id="completion" class="mt-2" role="status"></p>
  `;

  byId("complete").addEventListener("click", async () => {
    const status = byId("completion");
    try {
      const userId = sessionStorage.getItem(userKey);
      if (!userId) {
        status.textContent = "Войдите, чтобы сохранить прогресс.";
        return;
      }

      const user = await api("users/" + userId);
      const completed = user.completed;
      if (!completed.includes(id)) {
        completed.push(id);
        await api("users/" + userId, {
          method: "PATCH",
          body: { completed },
        });
      }
      status.textContent = "Тренировка отмечена в личном кабинете.";
    } catch (error) {
      status.textContent = error.message;
    }
  });
}

function setupAuth() {
  const form = byId("auth");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const session = await api(form.dataset.mode, {
        method: "POST",
        body: { email: byId("email").value, name: byId("name")?.value, password: byId("password").value },
      });
      sessionStorage.setItem(tokenKey, session.accessToken);
      sessionStorage.setItem(userKey, session.user.id);
      location.href = "profile.html";
    } catch (error) {
      byId("auth-status").textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
}

async function renderProfile() {
  const account = byId("account");
  if (!account) return;
  const workouts = await api("workouts");
  const plans = await api("training-plans");
  const plan = plans[0];
  if (plan) {
    byId("plan-title").textContent = plan.title;
    byId("plan").innerHTML = plan.workouts.map(({ day, workout_id }) => {
      const workout = workouts.find(({ id }) => id === workout_id);
      return workout ? `<li>${escape(day)} — <a href="workout.html?id=${workout.id}">${escape(workout.title)}</a></li>` : "";
    }).join("");
  }

  try {
    const userId = sessionStorage.getItem(userKey);
    if (!userId) {
      account.innerHTML = '<a href="login.html">Войдите</a>, чтобы увидеть личный прогресс.';
      return;
    }
    const user = await api("users/" + userId);
    account.textContent = user.name + " · " + user.email;
    const items = workouts.filter(({ id }) => user.completed.includes(id));
    byId("progress").innerHTML = items.length
      ? "<ul>" + items.map(({ title }) => "<li>" + escape(title) + "</li>").join("") + "</ul>"
      : "<p>Пока нет выполненных тренировок.</p>";
  } catch (error) {
    if (error.status !== 401 && error.status !== 403) throw error;
    sessionStorage.removeItem(tokenKey);
    account.innerHTML = '<a href="login.html">Войдите</a>, чтобы увидеть личный прогресс.';
    return;
  }

  byId("logout").hidden = false;
  byId("logout").addEventListener("click", () => {
    sessionStorage.removeItem(tokenKey);
    sessionStorage.removeItem(userKey);
    location.reload();
  });
}

async function initialize() {
  setupAuth();
  if (byId("workouts") || byId("workout")) {
    const levelList = await api("levels");
    const typeList = await api("workout-types");
    levels = Object.fromEntries(levelList.map(({ id, name }) => [id, name]));
    types = Object.fromEntries(typeList.map(({ id, name }) => [id, name]));
    await renderCatalog();
    await renderWorkout();
  }
  await renderProfile();
  if (byId("posts")) {
    const posts = await api("posts");
    byId("posts").innerHTML = posts.map(({ title, body }) =>
      `<article class="panel mb-3"><h2>${escape(title)}</h2><p>${escape(body)}</p></article>`
    ).join("");
  }
}

initialize().catch((error) => {
  const status = document.createElement("p");
  status.className = "alert alert-danger";
  status.setAttribute("role", "alert");
  status.textContent = "Не удалось загрузить данные. " + error.message;
  document.querySelector("main").prepend(status);
});
