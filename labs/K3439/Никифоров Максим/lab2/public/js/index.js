import { store } from "./store.js";
import { start, card } from "./ui.js";

start(async () => {
  const jobs = await store.list();
  const form = document.getElementById("filters");
  const list = document.getElementById("results");

  function search() {
    const fields = form.elements;
    const query = fields.q.value.trim().toLowerCase();
    const industry = fields.industry.value;
    const experience = fields.experience.value;
    const salary = Number(fields.salary.value);

    const found = jobs.filter((job) => {
      const text = (job.title + " " + job.company).toLowerCase();
      if (!text.includes(query)) return false;
      if (industry && job.industry !== industry) return false;
      if (experience && job.experience !== experience) return false;
      return job.salary >= salary;
    });

    document.getElementById("count").textContent = found.length;
    list.replaceChildren();
    for (const job of found) list.append(card(job));
    if (found.length === 0) list.textContent = "Вакансий не найдено.";
  }

  form.onsubmit = (event) => {
    event.preventDefault();
    search();
  };
  form.oninput = search;
  form.onreset = () => setTimeout(search, 0);
  search();
});
