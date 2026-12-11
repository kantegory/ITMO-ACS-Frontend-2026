import { request } from "./api.js";

const tokenKey = "recipes.access-token";
const form = document.querySelector("[data-auth-form]");
const submitButton = form?.querySelector("button[type=submit]");
const profile = document.getElementById("account-profile");
const accountLink = document.querySelector("[data-account-link]");
const authError = document.querySelector("[data-auth-error]");
const sessionEvents = new EventTarget();
let currentUser = null;

function readToken() {
  try {
    return sessionStorage.getItem(tokenKey);
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  return currentUser;
}

export function onUserChange(listener) {
  sessionEvents.addEventListener("change", listener);
}

export async function requestAsUser(path, options) {
  const token = readToken();
  if (!token || !currentUser) throw new Error("Войдите, чтобы продолжить.");

  try {
    return await request(path, { ...options, token });
  } catch (error) {
    if (error.status === 401 && readToken() === token) {
      sessionStorage.removeItem(tokenKey);
      renderUser(null);
      if (profile) location.replace("login.html");
    }
    throw error;
  }
}

function renderUser(user) {
  currentUser = user;
  accountLink.href = user ? "profile.html" : "login.html";
  accountLink.textContent = user ? "Личный кабинет" : "Войти";
  if (new URL(accountLink.href).pathname === location.pathname) {
    accountLink.setAttribute("aria-current", "page");
  } else {
    accountLink.removeAttribute("aria-current");
  }

  document.querySelectorAll("[data-guest-only]").forEach((element) => {
    element.hidden = Boolean(user);
  });

  if (profile) {
    profile.hidden = !user;
    if (user) document.getElementById("profile-name").textContent = user.name;
  }
  sessionEvents.dispatchEvent(new Event("change"));
}

function showError(message) {
  authError.textContent = message;
}

async function restoreSession() {
  const token = readToken();
  if (!token) {
    if (profile) location.replace("login.html");
    return;
  }

  submitButton?.setAttribute("aria-disabled", "true");
  if (profile) authError.textContent = "";

  try {
    const user = await request("/me", { token });
    if (readToken() !== token) return;
    if (form) location.replace("profile.html");
    else renderUser(user);
  } catch (error) {
    if (readToken() !== token) return;

    if (error.status === 401) {
      sessionStorage.removeItem(tokenKey);
      if (profile) location.replace("login.html");
    } else if (profile) {
      showError("Не удалось проверить вход. Обновите страницу, чтобы повторить.");
    }
  } finally {
    submitButton?.removeAttribute("aria-disabled");
  }
}

async function submitAuth(event) {
  event.preventDefault();
  if (submitButton.hasAttribute("aria-disabled")) return;

  const registering = form.dataset.authForm === "register";
  const body = {
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value,
  };
  if (registering) body.name = document.getElementById("display-name").value.trim();

  submitButton.setAttribute("aria-disabled", "true");
  authError.textContent = "";
  try {
    const { accessToken } = await request(registering ? "/register" : "/login", { method: "POST", body });
    if (!accessToken) throw new Error("В ответе сервера отсутствует токен.");
    sessionStorage.setItem(tokenKey, accessToken);
    location.replace("profile.html");
  } catch (error) {
    if (!registering && error.status === 400) {
      showError("Неверная почта или пароль.");
    } else if (registering && error.message === "Email already exists") {
      showError("Аккаунт с такой почтой уже есть.");
    } else {
      showError(registering ? "Не удалось зарегистрироваться. Попробуйте ещё раз." : "Не удалось войти. Попробуйте ещё раз.");
    }
    submitButton.removeAttribute("aria-disabled");
  }
}

function logout() {
  try {
    sessionStorage.removeItem(tokenKey);
    renderUser(null);
    location.replace("index.html");
  } catch {
    showError("Не удалось выйти. Попробуйте ещё раз.");
  }
}

form?.addEventListener("submit", submitAuth);
if (profile) {
  document.getElementById("logout-button").addEventListener("click", logout);
  window.addEventListener("pagehide", () => { profile.hidden = true; });
}
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    renderUser(null);
    restoreSession();
  }
});

restoreSession();
