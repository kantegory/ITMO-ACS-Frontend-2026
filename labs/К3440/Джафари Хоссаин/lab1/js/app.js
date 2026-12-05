const levels = { 1: "Начальный", 2: "Средний" };
const types = { 1: "Кардио", 2: "Силовая", 3: "Растяжка" };
const workouts = [
  {
    id: 1, title: "Кардио без прыжков", level_id: 1, workout_type_id: 1,
    duration_minutes: 15, description: "Динамичная тренировка для дома.",
    exercises: ["Марш на месте", "Шаги в стороны", "Подъём коленей"],
  },
  {
    id: 2, title: "Сильное тело", level_id: 2, workout_type_id: 2,
    duration_minutes: 35, description: "Тренировка с весом собственного тела.",
    exercises: ["Приседания", "Отжимания от опоры", "Планка"],
  },
  {
    id: 3, title: "Мягкая растяжка", level_id: 1, workout_type_id: 3,
    duration_minutes: 20, description: "Спокойное занятие для восстановления.",
    exercises: ["Круги плечами", "Наклоны корпуса", "Растяжка бёдер"],
  },
];

const byId = (id) => document.getElementById(id);
const read = (key, fallback) => JSON.parse(localStorage.getItem("fitness:" + key)) ?? fallback;
const write = (key, value) => localStorage.setItem("fitness:" + key, JSON.stringify(value));
const metadata = (workout) =>
  [levels[workout.level_id], types[workout.workout_type_id], workout.duration_minutes + " мин"].join(" · ");

function renderCatalog() {
  const grid = byId("workouts");
  if (!grid) return;
  const filters = byId("filters");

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
          <p class="eyebrow">${metadata(workout)}</p>
          <h3>${workout.title}</h3>
          <p>${workout.description}</p>
          <a href="workout.html?id=${workout.id}" class="btn btn-outline-success">Открыть</a>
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

function progressKey(account) {
  return "progress:" + account.email;
}

function renderWorkout() {
  const detail = byId("workout");
  if (!detail) return;
  const id = Number(new URLSearchParams(location.search).get("id"));
  const workout = workouts.find((item) => item.id === id);
  if (!workout) {
    detail.innerHTML = '<h1>Тренировка не найдена</h1><a href="search.html">К списку тренировок</a>';
    return;
  }

  detail.innerHTML = `
    <a href="search.html">Все тренировки</a>
    <h1 class="mt-3">${workout.title}</h1>
    <p class="eyebrow">${metadata(workout)}</p>
    <p>${workout.description}</p>
    <section class="panel mb-3">
      <h2>Порядок упражнений</h2>
      <p>Начните с лёгкой разминки. Выполняйте движения в комфортном темпе и отдыхайте между упражнениями.</p>
      <ol>${workout.exercises.map((exercise) => "<li>" + exercise + "</li>").join("")}</ol>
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

  byId("complete").addEventListener("click", () => {
    const account = read("account", null);
    if (!account) {
      byId("completion").innerHTML = '<a href="login.html">Войдите</a>, чтобы сохранить прогресс.';
      return;
    }
    const key = progressKey(account);
    const completed = new Set(read(key, []));
    completed.add(id);
    write(key, [...completed]);
    byId("completion").textContent = "Тренировка отмечена в личном кабинете.";
  });
}

function setupAuth() {
  const form = byId("auth");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = byId("email").value.trim().toLowerCase();
    const name = byId("name")?.value.trim();
    const profiles = read("profiles", []);
    const existing = profiles.find((profile) => profile.email === email);
    if (form.dataset.mode === "register") {
      if (!name || existing) {
        byId("auth-status").textContent = existing ? "Этот email уже зарегистрирован." : "Введите имя.";
        return;
      }
      write("profiles", [...profiles, { email, name }]);
    } else if (!existing) {
      byId("auth-status").textContent = "Сначала создайте учебный аккаунт.";
      return;
    }
    write("account", existing || { email, name });
    location.href = "profile.html";
  });
}

function renderProfile() {
  if (!byId("account")) return;
  const account = read("account", null);
  if (!account) {
    byId("account").innerHTML = '<a href="login.html">Войдите</a>, чтобы увидеть личный прогресс.';
    return;
  }
  byId("account").textContent = account.name + " · " + account.email;
  const completed = read(progressKey(account), []);
  const done = workouts.filter((workout) => completed.includes(workout.id));
  byId("progress").innerHTML = done.length
    ? "<ul>" + done.map((workout) => "<li>" + workout.title + "</li>").join("") + "</ul>"
    : "<p>Пока нет выполненных тренировок.</p>";

  byId("logout").hidden = false;
  byId("logout").addEventListener("click", () => {
    localStorage.removeItem("fitness:account");
    location.reload();
  });
}

renderCatalog();
renderWorkout();
setupAuth();
renderProfile();
