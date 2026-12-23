// В макете для входа достаточно указать почту. Пароль не сохраняется.
const email = localStorage.getItem('demoEmail');
let plan = JSON.parse(localStorage.getItem('plan:' + email)) || [];

function savePlan() {
  localStorage.setItem('plan:' + email, JSON.stringify(plan));
}

const errorBox = document.querySelector('#error');
const userLink = document.querySelector('#user');

if (email) {
  userLink.href = 'profile.html';
  userLink.textContent = 'Мой план';
}

const auth = document.querySelector('#auth');
if (auth) {
  auth.onsubmit = event => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(auth));
    localStorage.setItem('demoEmail', fields.email);
    location.href = 'profile.html';
  };
}

function showCatalog(workouts) {
  const form = document.querySelector('#filters');
  const results = document.querySelector('#results');
  const card = document.querySelector('#card');
  const search = document.querySelector('#search');
  const level = document.querySelector('#level');
  const type = document.querySelector('#type');
  const minutes = document.querySelector('#minutes');

  function filterWorkouts() {
    const query = search.value.trim().toLowerCase();
    const matches = workouts.filter(item =>
      item.title.toLowerCase().includes(query) &&
      (!level.value || item.level === level.value) &&
      (!type.value || item.type === type.value) &&
      (!minutes.value || item.minutes <= Number(minutes.value))
    );

    results.replaceChildren();
    document.querySelector('#count').textContent = 'Найдено: ' + matches.length;
    if (!matches.length) {
      results.textContent = 'Ничего не найдено. Попробуйте изменить фильтры.';
    }
    for (const item of matches) {
      const row = card.content.cloneNode(true);
      row.querySelector('a').href = 'workout.html?id=' + item.id;
      row.querySelector('img').src = 'images/' + item.photo + '.jpg';
      row.querySelector('.time').textContent = item.minutes + ' мин';
      row.querySelector('.meta').textContent = item.type + ' · ' + item.level;
      row.querySelector('h2').textContent = item.title;
      results.append(row);
    }
  }

  form.oninput = filterWorkouts;
  form.onsubmit = event => event.preventDefault();
  form.onreset = () => setTimeout(filterWorkouts, 0);
  filterWorkouts();
}

function showWorkout(workouts) {
  const id = Number(new URLSearchParams(location.search).get('id'));
  const item = workouts.find(workout => workout.id === id);
  if (!item) {
    errorBox.textContent = 'Тренировка не найдена.';
    return;
  }

  document.querySelector('#details').hidden = false;
  document.title = item.title + ' — Ритм';
  document.querySelector('h1').textContent = item.title;
  document.querySelector('.meta').textContent = item.type + ' · ' + item.level + ' · ' + item.minutes + ' мин';
  document.querySelector('#description').textContent = item.description;
  for (const step of item.steps) {
    const li = document.createElement('li');
    li.textContent = step;
    document.querySelector('#steps').append(li);
  }

  const video = document.querySelector('#video');
  video.href = 'https://www.youtube.com/watch?v=' + item.video;
  const player = document.querySelector('iframe');
  player.title = 'Видеотренировка «' + item.title + '»';
  player.src = 'https://www.youtube-nocookie.com/embed/' + item.video;

  const add = document.querySelector('#add');
  if (!email) {
    add.textContent = 'Войти и составить план';
    add.onclick = () => location.href = 'login.html';
    return;
  }

  const inPlan = plan.some(entry => entry.id === id);
  if (inPlan) {
    add.textContent = 'Перейти к плану';
  }
  add.onclick = () => {
    if (!inPlan) {
      plan.push({ id, done: false });
      savePlan();
    }
    location.href = 'profile.html';
  };
}

function showProfile(workouts) {
  if (!email) {
    location.href = 'login.html';
    return;
  }

  document.querySelector('#logout').onclick = () => {
    localStorage.removeItem('demoEmail');
    location.href = 'login.html';
  };
  document.querySelector('#account').textContent = email;
  const list = document.querySelector('#plan');

  function updateProgress() {
    const done = plan.filter(entry => entry.done).length;
    document.querySelector('#progress').textContent = plan.length
      ? 'Выполнено ' + done + ' из ' + plan.length
      : 'План пока пуст. Добавьте занятие из каталога.';
  }

  updateProgress();
  for (const entry of plan) {
    const item = workouts.find(workout => workout.id === entry.id);
    const row = document.querySelector('#entry').content.cloneNode(true);
    const li = row.querySelector('li');
    const link = row.querySelector('a');
    link.href = 'workout.html?id=' + item.id;
    link.textContent = item.title + ' · ' + item.minutes + ' мин';

    const check = row.querySelector('input');
    check.checked = entry.done;
    check.setAttribute('aria-label', 'Выполнено — ' + item.title);
    check.onchange = () => {
      entry.done = check.checked;
      savePlan();
      updateProgress();
    };

    const remove = row.querySelector('button');
    remove.setAttribute('aria-label', 'Убрать из плана — ' + item.title);
    remove.onclick = () => {
      plan = plan.filter(row => row.id !== item.id);
      savePlan();
      li.remove();
      updateProgress();
    };
    list.append(row);
  }
}

if (document.querySelector('#filters')) {
  showCatalog(workouts);
}
if (document.querySelector('#details')) {
  showWorkout(workouts);
}
if (document.querySelector('#plan')) {
  showProfile(workouts);
}
