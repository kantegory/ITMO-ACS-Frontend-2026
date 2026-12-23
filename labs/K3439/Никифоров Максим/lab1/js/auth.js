import { store } from "./store.js";
import { start, cabinet, showError } from "./ui.js";

start((user) => {
  if (user) return location.replace(cabinet(user));
  const form = document.getElementById("auth");

  form.onsubmit = (event) => {
    event.preventDefault();
    const fields = form.elements;
    const email = fields.email.value.trim().toLowerCase();

    try {
      let account;
      if (fields.role) {
        const name = fields.name.value.trim();
        if (!name) throw Error("Укажите имя или название компании.");
        account = store.register(name, email, fields.role.value);
      } else {
        account = store.login(email);
      }
      location.replace(cabinet(account));
    } catch (error) {
      showError(error);
    }
  };
});
