const API_URL = "http://localhost:3000";
const authToken = () => localStorage.getItem("careerly-token");
async function apiRequest(path, options = {}) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };
  if (authToken()) headers.Authorization = `Bearer ${authToken()}`;
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail =
      typeof body === "string" ? body : body.message || body.error || "";
    throw new Error(detail || `Ошибка API (${response.status})`);
  }
  return body;
}
function announce(message, kind = "danger") {
  const status = document.querySelector("[data-status]");
  if (!status) return;
  status.className = `alert alert-${kind} status`;
  status.textContent = message;
}
function money(amount) {
  return `от ${Number(amount).toLocaleString("ru-RU")} ₽`;
}

async function loadJobs() {
  const container = document.querySelector("#jobList");
  if (!container) return;
  const status = document.querySelector("[data-status]");
  try {
    const jobs = await apiRequest("/jobs");
    if (status) {
      status.className = "status";
      status.textContent = `${jobs.length} вакансий загружено из API`;
    }
    const render = () => {
      const query =
        `${document.querySelector("#query").value} ${document.querySelector("#location")?.value || ""}`
          .trim()
          .toLocaleLowerCase("ru");
      const industry = document.querySelector("#industry").value;
      const experience = document.querySelector("#experience").value;
      const minSalary = Number(document.querySelector("#salary").value) || 0;
      const formats = [
        ...document.querySelectorAll(".filter-format:checked"),
      ].map((item) => item.value);
      let found = jobs.filter(
        (job) =>
          (!query ||
            query
              .split(/\s+/)
              .every((term) =>
                `${job.title} ${job.company} ${job.location}`
                  .toLocaleLowerCase("ru")
                  .includes(term),
              )) &&
          (industry === "all" || job.industry === industry) &&
          (experience === "all" || job.experience === experience) &&
          job.salary >= minSalary &&
          (!formats.length || formats.includes(job.format)),
      );
      const sort = document.querySelector("#sortJobs")?.value;
      if (sort === "salary")
        found = [...found].sort((a, b) => b.salary - a.salary);
      if (sort === "title")
        found = [...found].sort((a, b) => a.title.localeCompare(b.title, "ru"));
      document.querySelector("#resultCount").textContent =
        `Найдено вакансий: ${found.length}`;
      document.querySelector("#emptyState").hidden = found.length > 0;
      const saved = JSON.parse(
        localStorage.getItem("careerly-saved-jobs") || "[]",
      );
      container.innerHTML = found
        .map(
          (job) =>
            `<article class="col-md-6"><div class="card-job p-4"><div class="d-flex justify-content-between"><div class="logo-box mb-3" aria-hidden="true">${escapeHTML(job.company.slice(0, 1))}</div><button class="save-job btn btn-sm ${saved.includes(String(job.id)) ? "btn-warning" : "btn-outline-secondary"}" data-id="${escapeHTML(job.id)}" type="button" aria-label="${saved.includes(String(job.id)) ? "Убрать из сохранённого" : "Сохранить вакансию"}"><i class="bi ${saved.includes(String(job.id)) ? "bi-bookmark-fill" : "bi-bookmark"}"></i></button></div><h3 class="h5"><a class="text-decoration-none" href="vacancy.html#id=${encodeURIComponent(job.id)}">${escapeHTML(job.title)}</a></h3><p class="mb-2">${escapeHTML(job.company)}</p><p class="fw-bold">${money(job.salary)}</p><p class="small muted mb-0">${escapeHTML(job.location)} · ${escapeHTML(job.format)} · ${escapeHTML(job.experience)}</p><p class="small mt-3 mb-0">${escapeHTML(job.description)}</p></div></article>`,
        )
        .join("");
      container.querySelectorAll(".save-job").forEach((button) =>
        button.addEventListener("click", () => {
          const current = JSON.parse(
            localStorage.getItem("careerly-saved-jobs") || "[]",
          );
          const id = String(button.dataset.id);
          const next = current.includes(id)
            ? current.filter((item) => item !== id)
            : [...current, id];
          localStorage.setItem("careerly-saved-jobs", JSON.stringify(next));
          button.classList.toggle("btn-warning", next.includes(id));
          button.classList.toggle("btn-outline-secondary", !next.includes(id));
          button.innerHTML = `<i class="bi ${next.includes(id) ? "bi-bookmark-fill" : "bi-bookmark"}"></i>`;
          button.setAttribute(
            "aria-label",
            next.includes(id) ? "Убрать из сохранённого" : "Сохранить вакансию",
          );
        }),
      );
    };
    ["query", "industry", "experience", "salary"].forEach((id) =>
      document.querySelector(`#${id}`).addEventListener("input", render),
    );
    document.querySelector("#location")?.addEventListener("input", render);
    document.querySelector("#sortJobs")?.addEventListener("change", render);
    document
      .querySelectorAll(".filter-format")
      .forEach((input) => input.addEventListener("change", render));
    document.querySelector("#resetFilters").addEventListener("click", () => {
      document.querySelector("#filters").reset();
      render();
    });
    render();
    document.querySelector("#heroSearch")?.addEventListener("click", () => {
      document.querySelector("#jobs").scrollIntoView({ behavior: "smooth" });
      render();
    });
  } catch (error) {
    announce(
      `Не удалось подключиться к API (${API_URL}). Убедитесь, что в терминале запущена команда npm run api, затем обновите страницу.`,
      "warning",
    );
  }
}
function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
}

document.addEventListener("DOMContentLoaded", async () => {
  const navAuth = document.querySelector("[data-auth-nav]");
  if (navAuth) {
    const user = JSON.parse(localStorage.getItem("careerly-user") || "null");
    if (authToken() && user) {
      document
        .querySelector('a[href="login.html"]')
        ?.closest(".nav-item")
        ?.classList.add("d-none");
      document
        .querySelector('a[href="register.html"]')
        ?.closest(".nav-item")
        ?.classList.add("d-none");
      document
        .querySelector('footer a[href="login.html"]')
        ?.classList.add("d-none");
      document
        .querySelector('footer a[href="register.html"]')
        ?.classList.add("d-none");
      navAuth.innerHTML = `<a class="btn btn-outline-primary" href="${user.role === "employer" ? "employer.html" : "profile.html"}">${escapeHTML(user.name || "Мой профиль")}</a><button class="btn btn-outline-secondary" id="logout" type="button">Выйти</button>`;
    }
  }
  if (document.querySelector("#jobList")) loadJobs();
  const loginForm = document.querySelector("#loginForm");
  if (loginForm)
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const data = await apiRequest("/login", {
          method: "POST",
          body: JSON.stringify({
            email: loginForm.elements.email.value,
            password: loginForm.elements.password.value,
          }),
        });
        localStorage.setItem("careerly-token", data.accessToken);
        localStorage.setItem("careerly-user", JSON.stringify(data.user));
        const target =
          new URLSearchParams(location.search).get("return") ||
          (data.user.role === "employer" ? "employer.html" : "profile.html");
        window.location.href = target;
      } catch (error) {
        announce(error.message);
      }
    });
  const registerForm = document.querySelector("#registerForm");
  if (registerForm)
    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const data = await apiRequest("/register", {
          method: "POST",
          body: JSON.stringify({
            name: registerForm.elements.name.value,
            email: registerForm.elements.email.value,
            password: registerForm.elements.password.value,
            role: registerForm.elements.role.value,
          }),
        });
        localStorage.setItem("careerly-token", data.accessToken);
        localStorage.setItem("careerly-user", JSON.stringify(data.user));
        window.location.href =
          data.user.role === "employer" ? "employer.html" : "profile.html";
      } catch (error) {
        announce(error.message);
      }
    });
  if (document.querySelector("#userName")) {
    if (!authToken()) {
      window.location.replace("login.html");
      return;
    }
    const tokenUser = JSON.parse(localStorage.getItem("careerly-user") || "{}");
    document.querySelector("#userName").textContent =
      tokenUser.name || "Соискатель";
    document.querySelector("#userEmail").textContent = tokenUser.email || "";
  }
  const employerName = document.querySelector("#employerName");
  if (employerName) {
    if (!authToken()) {
      window.location.replace("login.html");
      return;
    }
    const user = JSON.parse(localStorage.getItem("careerly-user") || "{}");
    employerName.textContent = user.name || "работодатель";
    try {
      await renderEmployerJobs();
    } catch (error) {
      announce(error.message);
    }
  }
  const profileForm = document.querySelector("#profileForm");
  if (profileForm) {
    const saved = JSON.parse(localStorage.getItem("careerly-resume") || "{}");
    const title = document.querySelector("#resumeTitle");
    const skills = document.querySelector("#resumeSkills");
    const salary = document.querySelector("#resumeSalary");
    const editTitle = document.querySelector("#editTitle");
    const editSkills = document.querySelector("#editSkills");
    const editSalary = document.querySelector("#editSalary");
    const badgeContainer = document.querySelector("#resumeSkillBadges");
    const renderSkillBadges = (value) => {
      badgeContainer.innerHTML = value
        .split(/[·,]/)
        .map((skill) => skill.trim())
        .filter(Boolean)
        .map(
          (skill) =>
            `<span class="badge rounded-pill text-bg-light">${escapeHTML(skill)}</span>`,
        )
        .join("");
    };
    if (saved.title) title.textContent = saved.title;
    if (saved.skills) skills.textContent = saved.skills;
    if (saved.salary) salary.textContent = money(saved.salary);
    renderSkillBadges(skills.textContent);
    profileForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const resume = {
        title: editTitle.value.trim(),
        skills: editSkills.value.trim(),
        salary: Number(editSalary.value),
      };
      localStorage.setItem("careerly-resume", JSON.stringify(resume));
      title.textContent = resume.title;
      skills.textContent = resume.skills;
      renderSkillBadges(resume.skills);
      salary.textContent = money(resume.salary);
      bootstrap.Modal.getOrCreateInstance(
        document.querySelector("#editProfile"),
      ).hide();
      announce("Резюме сохранено в этом браузере.", "success");
    });
    document
      .querySelector('[data-bs-target="#editProfile"]')
      .addEventListener("click", () => {
        editTitle.value = title.textContent;
        editSkills.value = skills.textContent;
        editSalary.value = String(
          Number(salary.textContent.replace(/\D/g, "")) || 180000,
        );
      });
  }
  const newJobForm = document.querySelector("#newJobForm");
  if (newJobForm)
    newJobForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const user = JSON.parse(localStorage.getItem("careerly-user") || "{}");
      try {
        await apiRequest("/jobs", {
          method: "POST",
          body: JSON.stringify({
            title: newJobForm.elements.title.value.trim(),
            company: newJobForm.elements.company.value.trim(),
            salary: Number(newJobForm.elements.salary.value),
            description: newJobForm.elements.description.value.trim(),
            industry: "other",
            format: "В офисе",
            experience: "Любой опыт",
            location: "Не указано",
            userId: user.id,
          }),
        });
        newJobForm.reset();
        bootstrap.Modal.getOrCreateInstance(
          document.querySelector("#newJob"),
        ).hide();
        await renderEmployerJobs();
        announce("Вакансия опубликована.", "success");
        const toast = document.querySelector("#toast");
        if (toast) {
          toast.querySelector("[data-toast-message]").textContent =
            "Вакансия опубликована";
          bootstrap.Toast.getOrCreateInstance(toast).show();
        }
      } catch (error) {
        announce(`Не удалось опубликовать вакансию: ${error.message}`);
      }
    });
  document.querySelector("#logout")?.addEventListener("click", () => {
    localStorage.removeItem("careerly-token");
    localStorage.removeItem("careerly-user");
    window.location.href = "index.html";
  });
  const vacancy = document.querySelector("#vacancy");
  if (vacancy) {
    try {
      const id =
        new URLSearchParams(location.hash.slice(1)).get("id") ||
        new URLSearchParams(location.search).get("id");
      if (!id) throw new Error("Выберите вакансию из списка.");
      const jobs = await apiRequest("/jobs");
      const job = jobs.find((item) => String(item.id) === id);
      if (!job)
        throw new Error(
          `Вакансия с номером ${id} не найдена. Вернитесь к списку вакансий.`,
        );
      document.querySelector("#vacancyTitle").textContent = job.title;
      document.querySelector("#vacancyCompany").textContent = job.company;
      document.querySelector("#vacancySalary").textContent = money(job.salary);
      document.querySelector("#vacancyDetails").textContent = job.description;
      const apply = document.querySelector("#applyJob");
      if (apply)
        apply.href = authToken()
          ? "#apply"
          : `login.html?return=${encodeURIComponent(`vacancy.html#id=${id}`)}`;
      if (apply && authToken()) apply.textContent = "Откликнуться";
      else if (apply) apply.textContent = "Войти и откликнуться";
      if (apply) apply.hidden = false;
    } catch (error) {
      announce(error.message);
    }
  }
  const applyButton = document.querySelector("#applyJob");
  if (applyButton)
    applyButton.addEventListener("click", async (event) => {
      if (!authToken()) return;
      event.preventDefault();
      try {
        const id =
          new URLSearchParams(location.hash.slice(1)).get("id") ||
          new URLSearchParams(location.search).get("id");
        await apiRequest("/applications", {
          method: "POST",
          body: JSON.stringify({
            jobId: Number(id),
            userId: JSON.parse(localStorage.getItem("careerly-user") || "{}")
              .id,
            createdAt: new Date().toISOString(),
          }),
        });
        announce("Отклик отправлен работодателю.", "success");
        applyButton.disabled = true;
        applyButton.textContent = "Вы откликнулись";
      } catch (error) {
        announce(`Не удалось отправить отклик: ${error.message}`);
      }
    });
  if (
    document.querySelector("#myApplications") ||
    document.querySelector("#savedJobs")
  ) {
    try {
      const jobs = await apiRequest("/jobs");
      const user = JSON.parse(localStorage.getItem("careerly-user") || "{}");
      const savedIds = JSON.parse(
        localStorage.getItem("careerly-saved-jobs") || "[]",
      );
      const savedJobs = jobs.filter((job) => savedIds.includes(String(job.id)));
      const savedContainer = document.querySelector("#savedJobs");
      if (savedContainer)
        savedContainer.innerHTML = savedJobs.length
          ? savedJobs
              .map(
                (job) =>
                  `<p><a href="vacancy.html#id=${job.id}">${escapeHTML(job.title)}</a></p>`,
              )
              .join("")
          : '<p class="mb-0">Пока нет сохранённых вакансий.</p>';
      const apps = await apiRequest(
        `/applications?userId=${encodeURIComponent(user.id)}`,
      );
      const mine = apps.filter((app) => String(app.userId) === String(user.id));
      const applications = document.querySelector("#myApplications");
      if (applications)
        applications.innerHTML = mine.length
          ? mine
              .map((app) => {
                const job = jobs.find(
                  (item) => String(item.id) === String(app.jobId),
                );
                return job
                  ? `<p><a href="vacancy.html#id=${job.id}">${escapeHTML(job.title)}</a> <span class="text-secondary">— отклик отправлен</span></p>`
                  : "";
              })
              .join("")
          : '<p class="text-secondary mb-0">Вы ещё не откликались на вакансии.</p>';
    } catch (error) {
      announce(`Не удалось загрузить отклики: ${error.message}`, "warning");
    }
  }
});

async function renderEmployerJobs() {
  const holder = document.querySelector("#employerJobs");
  if (!holder) return;
  const [jobs, applications] = await Promise.all([
    apiRequest("/jobs"),
    apiRequest("/applications"),
  ]);
  const user = JSON.parse(localStorage.getItem("careerly-user") || "{}");
  const managedJobs = jobs.filter(
    (job) => !job.userId || String(job.userId) === String(user.id),
  );
  holder.innerHTML = managedJobs
    .map((job) => {
      const count = applications.filter(
        (app) => String(app.jobId) === String(job.id),
      ).length;
      return `<div class="col-md-6"><article class="card-job p-3"><h3 class="h6"><a href="vacancy.html#id=${encodeURIComponent(job.id)}">${escapeHTML(job.title)}</a></h3><p class="small text-secondary mb-1">${escapeHTML(job.company)} · ${money(job.salary)}</p><span class="badge text-bg-light">Откликов: ${count}</span></article></div>`;
    })
    .join("");
}
