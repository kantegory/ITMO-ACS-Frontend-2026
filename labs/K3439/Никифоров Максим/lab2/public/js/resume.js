import { store } from "./store.js";
import { start, showError } from "./ui.js";

start((user) => {
  const form = document.getElementById("resume");
  const saved = document.getElementById("saved");
  document.getElementById("identity").textContent = user.name + " · " + user.email;
  form.hidden = false;
  if (user.resume) {
    for (const field of form.elements) {
      if (field.name) field.value = user.resume[field.name] || "";
    }
  }

  form.oninput = () => {
    saved.textContent = "";
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    const resume = Object.fromEntries(new FormData(form));
    try {
      await store.saveResume(resume);
      saved.textContent = "Резюме сохранено.";
    } catch (error) {
      showError(error);
    }
  };
}, "applicant");
