import { store } from "./store.js";

export function cabinet(user) {
  if (user.role === "applicant") return "resume.html";
  return "employer.html";
}

export function showError(error) {
  const box = document.getElementById("error");
  box.textContent = error.message;
  box.hidden = false;
}

function link(text, url, style) {
  const a = document.createElement("a");
  a.href = url;
  a.textContent = text;
  a.className = style;
  return a;
}

// Общая шапка и проверка доступа к кабинету.
export async function start(render, role) {
  try {
    const user = await store.current();
    if (role && !user) return location.replace("login.html");
    if (role && role !== user.role) return location.replace(cabinet(user));

    const nav = document.getElementById("account");
    if (user) {
      const title = user.role === "applicant" ? "Моё резюме" : "Мои вакансии";
      nav.append(link(title, cabinet(user), "btn btn-light"));
      const exit = document.createElement("button");
      exit.className = "btn btn-outline-secondary";
      exit.textContent = "Выйти";
      exit.onclick = () => {
        store.logout();
        location.assign("index.html");
      };
      nav.append(exit);
    } else {
      nav.append(link("Войти", "login.html", "btn btn-light"));
      nav.append(link("Регистрация", "register.html", "btn btn-success"));
    }
    await render(user);
  } catch (error) {
    showError(error);
  }
}

export function card(job) {
  const item = document.createElement("article");
  item.className = "card p-3 mb-3";
  const title = link(job.title, "vacancy.html?id=" + job.id, "h5 text-success");
  const info = document.createElement("div");
  info.textContent = [job.company, job.city, job.experience].join(" · ");
  const pay = document.createElement("strong");
  pay.textContent = job.salary + " ₽ в месяц";
  item.append(title, info, pay);
  return item;
}
