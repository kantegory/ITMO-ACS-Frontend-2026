import { store } from "./store.js";
import { start, cabinet, showError } from "./ui.js";

start((user) => {
  if (user) return location.replace(cabinet(user));
  const form = document.getElementById("auth");

  form.onsubmit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.email = data.email.trim().toLowerCase();

    try {
      let account;
      if (data.role) {
        data.name = data.name.trim();
        if (!data.name) throw Error("Укажите имя или название компании.");
        account = await store.register(data);
      } else {
        account = await store.login(data);
      }
      location.replace(cabinet(account));
    } catch (error) {
      showError(error);
    }
  };
});
