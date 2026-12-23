import { store } from "./store.js";
import { start } from "./ui.js";

start(() => {
  const id = Number(new URLSearchParams(location.search).get("id"));
  const job = store.get(id);
  if (!job) throw Error("Вакансия не найдена.");

  document.getElementById("title").textContent = job.title;
  document.getElementById("company").textContent =
    [job.company, job.city, job.industry, job.experience].join(" · ");
  document.getElementById("salary").textContent =
    job.salary + " ₽ в месяц";
  document.getElementById("description").textContent = job.description;
  document.getElementById("requirements").textContent = job.requirements;
  document.getElementById("details").hidden = false;
});
