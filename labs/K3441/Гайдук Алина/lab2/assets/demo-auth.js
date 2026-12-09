const demoAuthForm = document.querySelector("[data-demo-auth]");
const demoProfile = document.getElementById("demo-profile");
const accountLink = document.querySelector("[data-account-link]");
const authError = document.querySelector("[data-auth-error]");

function changeDemoSession(updateSession, destination) {
  try {
    updateSession();
  } catch {
    authError.hidden = false;
    return;
  }

  location.replace(destination);
}

function updateDemoAuth() {
  const user = recipeData.getDemoUser();

  if (demoProfile && !user) {
    demoProfile.hidden = true;
    location.replace("login.html");
    return;
  }

  if (demoAuthForm && user) {
    location.replace("profile.html");
    return;
  }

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

  if (demoProfile) {
    document.getElementById("profile-name").textContent = user.name + " · демо-профиль";
    demoProfile.hidden = false;
  }
}

if (demoAuthForm) {
  demoAuthForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const name = document.getElementById("display-name")?.value;
    changeDemoSession(() => recipeData.startDemoSession(email, name), "profile.html");
  });
}

if (demoProfile) {
  document.getElementById("logout-button").addEventListener("click", () => {
    changeDemoSession(recipeData.endDemoSession, "index.html");
  });
}

updateDemoAuth();
recipeData.onStorageChange(updateDemoAuth);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    updateDemoAuth();
  }
});
