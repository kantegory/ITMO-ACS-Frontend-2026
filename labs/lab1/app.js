const jobs = [
  {
    title: "Frontend-разработчик",
    company: "Mediacube",
    industry: "it",
    format: "Удалённо",
    experience: "1–3 года",
    salary: 180000,
    location: "Можно работать из любой точки",
    logo: "M",
    color: "#e7e4ff",
  },
  {
    title: "Product Designer",
    company: "Finam",
    industry: "design",
    format: "Гибрид",
    experience: "3–6 лет",
    salary: 210000,
    location: "Москва",
    logo: "F",
    color: "#dff6ed",
  },
  {
    title: "Backend-разработчик (Python)",
    company: "Cloudly",
    industry: "it",
    format: "Удалённо",
    experience: "3–6 лет",
    salary: 240000,
    location: "Можно работать из любой точки",
    logo: "C",
    color: "#dff0ff",
  },
  {
    title: "Менеджер по маркетингу",
    company: "Level Group",
    industry: "marketing",
    format: "В офисе",
    experience: "1–3 года",
    salary: 130000,
    location: "Санкт-Петербург",
    logo: "L",
    color: "#fff0d9",
  },
  {
    title: "Финансовый аналитик",
    company: "Nord Capital",
    industry: "finance",
    format: "Гибрид",
    experience: "Без опыта",
    salary: 95000,
    location: "Москва",
    logo: "N",
    color: "#ffe2e7",
  },
  {
    title: "Системный аналитик",
    company: "Datawise",
    industry: "it",
    format: "В офисе",
    experience: "1–3 года",
    salary: 160000,
    location: "Казань",
    logo: "D",
    color: "#e5efff",
  },
];
const money = (n) => `от ${n.toLocaleString("ru-RU")} ₽`;
function renderJobs() {
  const list = document.querySelector("#jobList");
  if (!list) return;
  const q = (document.querySelector("#query")?.value || "").toLowerCase();
  const industry = document.querySelector("#industry")?.value || "all";
  const exp = document.querySelector("#experience")?.value || "all";
  const salary = Number(document.querySelector("#salary")?.value) || 0;
  const formats = [...document.querySelectorAll(".filter-format:checked")].map(
    (x) => x.value,
  );
  const result = jobs.filter(
    (j) =>
      (!q || `${j.title} ${j.company}`.toLowerCase().includes(q)) &&
      (industry === "all" || j.industry === industry) &&
      (exp === "all" || j.experience === exp) &&
      (!salary || j.salary >= salary) &&
      (!formats.length || formats.includes(j.format)),
  );
  document.querySelector("#resultCount").textContent =
    `Найдено ${result.length} ${result.length === 1 ? "вакансия" : "вакансий"}`;
  document
    .querySelector("#emptyState")
    .classList.toggle("d-none", result.length > 0);
  list.innerHTML = result
    .map(
      (j, i) =>
        `<div class="col-md-6"><article class="job-card"><div class="d-flex justify-content-between mb-3"><div class="company-logo" style="background:${j.color}">${j.logo}</div><button class="save-btn" aria-label="Сохранить вакансию" data-index="${i}"><i class="bi bi-bookmark"></i></button></div><a class="text-decoration-none text-dark" href="vacancy.html"><h3 class="mb-1">${j.title}</h3></a><div class="company mb-3">${j.company}</div><div class="salary mb-3">${money(j.salary)}</div><div class="job-meta"><span><i class="bi bi-geo-alt"></i> ${j.location}</span><span><i class="bi bi-briefcase"></i> ${j.format}</span></div></article></div>`,
    )
    .join("");
  list.querySelectorAll(".save-btn").forEach((btn) =>
    btn.addEventListener("click", () => {
      btn.classList.toggle("saved");
      btn.innerHTML = btn.classList.contains("saved")
        ? '<i class="bi bi-bookmark-fill"></i>'
        : '<i class="bi bi-bookmark"></i>';
      const toast = document.querySelector("#toast");
      if (toast) new bootstrap.Toast(toast).show();
    }),
  );
}
document.addEventListener("DOMContentLoaded", () => {
  if (document.querySelector("#jobList")) {
    ["query", "industry", "experience", "salary"].forEach((id) =>
      document.querySelector("#" + id)?.addEventListener("input", renderJobs),
    );
    document
      .querySelectorAll(".filter-format")
      .forEach((x) => x.addEventListener("change", renderJobs));
    document.querySelector("#resetFilters")?.addEventListener("click", () => {
      document.querySelector("#industry").value = "all";
      document.querySelector("#experience").value = "all";
      document.querySelector("#salary").value = "";
      document
        .querySelectorAll(".filter-format")
        .forEach((x) => (x.checked = false));
      renderJobs();
    });
    document.querySelector("#heroSearch")?.addEventListener("click", () => {
      document.querySelector("#jobs").scrollIntoView({ behavior: "smooth" });
      renderJobs();
    });
    renderJobs();
  }
  document.querySelectorAll(".demo-form").forEach((form) =>
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const alert = form.querySelector(".alert");
      alert?.classList.remove("d-none");
      const role = form.querySelector("select")?.value;
      window.setTimeout(() => {
        window.location.href =
          role === "Нанимаю сотрудников" ? "employer.html" : "profile.html";
      }, 500);
    }),
  );
});
