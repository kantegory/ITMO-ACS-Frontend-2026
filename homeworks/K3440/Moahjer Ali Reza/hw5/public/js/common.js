// Общие функции для всех страниц

const SHAPE_NAMES = {
  RECTANGLE: "Прямоугольник",
  SQUARE: "Квадрат",
  CIRCLE: "Круг",
  ELLIPSE: "Овал",
  RUNNER: "Дорожка",
  CUSTOM: "Нестандартная",
};

// Apply a theme choice, save it, and sync the dropdown menu
function applyTheme(choice) {
  // Resolve "system" to an actual theme using the media query
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  // Pick the concrete theme to apply
  const theme = choice === "system" ? (prefersDark ? "dark" : "light") : choice;

  // Update <html> attributes so CSS picks the right variables
  document.documentElement.setAttribute("data-theme", theme);
  // Remember the raw choice for next page load
  document.documentElement.setAttribute("data-theme-choice", choice);
  // Persist choice in localStorage
  localStorage.setItem("carpetshop_theme", choice);

  // Update the main button icon
  const mainIcon = document.getElementById("current-theme-icon");
  if (mainIcon) {
    mainIcon.querySelector("use").setAttribute("href", "assets/sprite.svg#icon-" + choice);
  }

  // Highlight the active option in the dropdown
  document.querySelectorAll(".theme-option").forEach((btn) => {
    // Toggle the 'active' class on the matching dropdown item
    btn.classList.toggle("active", btn.dataset.themeChoice === choice);
  });
}

// Wire up the theme dropdown menu
function setupThemeToggle() {
  // If the dropdown items are not on this page, nothing to do
  const themeOptions = document.querySelectorAll(".theme-option");
  if (themeOptions.length === 0) return;

  // Apply stored choice so the UI reflects the current state
  applyTheme(localStorage.getItem("carpetshop_theme") || "system");

  // Attach a click handler to each dropdown item
  themeOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Apply the selected theme
      applyTheme(btn.dataset.themeChoice);
      // Optionally close the dropdown menu after clicking (Bootstrap usually handles this)
      const dropdownBtn = document.getElementById("themeDropdown");
      if (dropdownBtn && window.bootstrap) {
        const bsDropdown = bootstrap.Dropdown.getInstance(dropdownBtn);
        if (bsDropdown) bsDropdown.hide();
      }
    });
  });

  // React to system theme changes when "system" is selected
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      // Only reapply when the user chose "system"
      if ((localStorage.getItem("carpetshop_theme") || "system") === "system") {
        applyTheme("system");
      }
    });
}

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
      '<li class="nav-item"><a class="nav-link' +
      (isCurrent ? " active" : "") +
      '" href="' +
      href +
      '"' +
      (isCurrent ? ' aria-current="page"' : "") +
      ">" +
      text +
      "</a></li>"
    );
  }

  // Build menu items based on auth state
  let items = link("index.html", "Каталог");
  if (getToken()) {
    items += link("profile.html", "Личный кабинет");
    items +=
      '<li class="nav-item"><button type="button" class="nav-link" id="logout-link">Выйти</button></li>';
  } else {
    items += link("login.html", "Вход");
    items += link("register.html", "Регистрация");
  }

  // Add the theme dropdown menu (replaces the three buttons)
  items +=
    '<li class="nav-item dropdown ms-md-2">' +
    '<button class="nav-link dropdown-toggle theme-dropdown-btn" type="button" id="themeDropdown" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Выбрать тему оформления">' +
    '<span id="current-theme-icon"><svg class="icon" aria-hidden="true" focusable="false"><use href="assets/sprite.svg#icon-system"></use></svg></span>' +
    "</button>" +
    '<ul class="dropdown-menu dropdown-menu-end" aria-labelledby="themeDropdown">' +
    '<li><button class="dropdown-item theme-option" type="button" data-theme-choice="system"><svg class="icon" aria-hidden="true" focusable="false"><use href="assets/sprite.svg#icon-system"></use></svg> Системная</button></li>' +
    '<li><button class="dropdown-item theme-option" type="button" data-theme-choice="light"><svg class="icon" aria-hidden="true" focusable="false"><use href="assets/sprite.svg#icon-light"></use></svg> Светлая</button></li>' +
    '<li><button class="dropdown-item theme-option" type="button" data-theme-choice="dark"><svg class="icon" aria-hidden="true" focusable="false"><use href="assets/sprite.svg#icon-dark"></use></svg> Тёмная</button></li>' +
    "</ul>" +
    "</li>";

  header.innerHTML =
    '<nav class="navbar navbar-expand-md navbar-dark bg-dark" aria-label="Главное меню">' +
    '<div class="container">' +
    '<a class="navbar-brand" href="index.html"><svg class="icon" aria-hidden="true" focusable="false"><use href="assets/sprite.svg#icon-carpet"></use></svg> CarpetShop</a>' +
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

  // Initialize the theme dropdown (only if it exists on this page)
  if (document.querySelector(".theme-option")) {
    setupThemeToggle();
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
  const tokens = (element.getAttribute(attribute) || "")
    .split(" ")
    .filter(Boolean);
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
