// Общие функции для всех страниц

const SHAPE_NAMES = {
  RECTANGLE: "Прямоугольник",
  SQUARE: "Квадрат",
  CIRCLE: "Круг",
  ELLIPSE: "Овал",
  RUNNER: "Дорожка",
  CUSTOM: "Нестандартная",
};

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatPrice(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

// ---------- сессия (токен и пользователь хранятся в localStorage) ----------
function getToken() {
  return localStorage.getItem("carpetshop_token");
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("carpetshop_user") || "null");
}

function setCurrentUser(user) {
  localStorage.setItem("carpetshop_user", JSON.stringify(user));
}

function saveSession(data) {
  localStorage.setItem("carpetshop_token", data.token);
  setCurrentUser(data.user);
}

function clearSession() {
  localStorage.removeItem("carpetshop_token");
  localStorage.removeItem("carpetshop_user");
}

async function logout() {
  try {
    await logoutRequest();
  } catch (err) {
    // если сервер недоступен или токен уже недействителен — всё равно выходим
  }
  clearSession();
  window.location.href = "index.html";
}

// ---------- меню ----------
function renderNavbar() {
  const header = document.getElementById("navbar");
  if (!header) return;

  const current = window.location.pathname.split("/").pop() || "index.html";

  // пункт меню; для текущей страницы добавляем aria-current="page"
  function link(href, text) {
    const isCurrent = href === current;
    return (
      '<li class="nav-item"><a class="nav-link' + (isCurrent ? " active" : "") + '" href="' + href + '"' +
      (isCurrent ? ' aria-current="page"' : "") + ">" + text + "</a></li>"
    );
  }

  let items = link("index.html", "Каталог");
  if (getToken()) {
    items += link("profile.html", "Личный кабинет");
    items += '<li class="nav-item"><button type="button" class="nav-link" id="logout-link">Выйти</button></li>';
  } else {
    items += link("login.html", "Вход");
    items += link("register.html", "Регистрация");
  }

  header.innerHTML =
    '<nav class="navbar navbar-expand-md navbar-dark bg-dark" aria-label="Главное меню">' +
    '<div class="container">' +
    '<a class="navbar-brand" href="index.html">CarpetShop</a>' +
    '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" ' +
    'aria-controls="menu" aria-expanded="false" aria-label="Открыть или закрыть меню">' +
    '<span class="navbar-toggler-icon" aria-hidden="true"></span></button>' +
    '<div class="collapse navbar-collapse" id="menu"><ul class="navbar-nav ms-auto">' +
    items +
    "</ul></div></div></nav>";

  const logoutButton = document.getElementById("logout-link");
  if (logoutButton) {
    logoutButton.addEventListener("click", () => logout());
  }
}

// показать сообщение в блоке с id="message" (это live-region: скринридер зачитает текст)
function showMessage(text, type) {
  const box = document.getElementById("message");
  if (!box) return;
  box.className = "alert alert-" + (type || "danger");
  box.textContent = text;
}

// ---------- проверка форм с поддержкой скринридеров ----------

// добавить/убрать значение в списке атрибута (например, aria-describedby="a b")
function toggleToken(element, attribute, token, on) {
  const tokens = (element.getAttribute(attribute) || "").split(" ").filter(Boolean);
  const index = tokens.indexOf(token);
  if (on && index === -1) tokens.push(token);
  if (!on && index !== -1) tokens.splice(index, 1);

  if (tokens.length) {
    element.setAttribute(attribute, tokens.join(" "));
  } else {
    element.removeAttribute(attribute);
  }
}

// aria-invalid и связь поля с текстом ошибки (aria-describedby)
function updateFieldState(field) {
  const invalid = !field.checkValidity();
  field.setAttribute("aria-invalid", invalid ? "true" : "false");

  const error = field.parentElement.querySelector(".invalid-feedback");
  if (error) {
    if (!error.id) error.id = field.id + "-error";
    toggleToken(field, "aria-describedby", error.id, invalid);
  }
}

// проверяет форму; при ошибках переводит фокус на первое неверное поле
function validateForm(form) {
  form.querySelectorAll("input, select, textarea").forEach(updateFieldState);

  const firstInvalid = form.querySelector(":invalid");
  if (firstInvalid) {
    form.classList.add("was-validated");
    firstInvalid.focus();
    return false;
  }
  return true;
}

// пока пользователь исправляет поле, состояние обновляется сразу
document.addEventListener("input", (e) => {
  if (e.target.hasAttribute("aria-invalid")) {
    updateFieldState(e.target);
  }
});

renderNavbar();
