const API_URL = "http://localhost:3000";

const authToken = () => localStorage.getItem("careerly-token");

function currentUser() {
  return JSON.parse(localStorage.getItem("careerly-user") || "null");
}

async function apiRequest(path, options = {}) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };

  if (authToken()) {
    headers.Authorization = `Bearer ${authToken()}`;
  }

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

  if (!status) {
    return;
  }

  status.className = `alert alert-${kind} status`;
  status.setAttribute("role", kind === "danger" ? "alert" : "status");
  status.setAttribute(
    "aria-live",
    kind === "danger" ? "assertive" : "polite",
  );
  status.setAttribute("aria-atomic", "true");
  status.textContent = message;
}

function money(amount) {
  return `от ${Number(amount).toLocaleString("ru-RU")} ₽`;
}

function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

function setFormBusy(form, isBusy) {
  if (!form) {
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  form.setAttribute("aria-busy", String(isBusy));

  if (submitButton) {
    submitButton.disabled = isBusy;
    submitButton.setAttribute("aria-busy", String(isBusy));
  }
}

function prepareAccessibleForm(form) {
  form.addEventListener(
    "invalid",
    (event) => {
      event.target.setAttribute("aria-invalid", "true");
    },
    true,
  );

  form.addEventListener("input", (event) => {
    event.target.removeAttribute("aria-invalid");
  });
}

function setAuthNavigation() {
  const navAuth = document.querySelector("[data-auth-nav]");
  const user = currentUser();

  if (!navAuth || !authToken() || !user) {
    return;
  }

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

  const profilePage =
    user.role === "employer" ? "employer.html" : "profile.html";
  const userName = escapeHTML(user.name || "Мой профиль");

  navAuth.innerHTML = `
    <a
      class="btn btn-outline-primary"
      href="${profilePage}"
      aria-label="Открыть профиль: ${userName}"
    >${userName}</a>
    <button class="btn btn-outline-secondary" id="logout" type="button">
      Выйти
    </button>
  `;
}

function setupLogout() {
  document.querySelectorAll("#logout").forEach((button) => {
    button.addEventListener("click", () => {
      localStorage.removeItem("careerly-token");
      localStorage.removeItem("careerly-user");
      window.location.href = "index.html";
    });
  });
}

function renderJobCard(job, savedIds) {
  const jobId = String(job.id);
  const saved = savedIds.includes(jobId);
  const titleId = `job-title-${escapeHTML(jobId)}`;
  const saveLabel = saved
    ? "Убрать из сохранённого"
    : "Сохранить вакансию";
  const companyInitial = escapeHTML(job.company?.slice(0, 1) || "C");

  return `
    <article class="col-md-6" aria-labelledby="${titleId}">
      <div class="card-job p-4">
        <div class="d-flex justify-content-between">
          <div class="logo-box mb-3" aria-hidden="true">${companyInitial}</div>
          <button
            class="save-job btn btn-sm ${saved ? "btn-warning" : "btn-outline-secondary"}"
            data-id="${escapeHTML(jobId)}"
            type="button"
            aria-label="${saveLabel}"
            aria-pressed="${saved}"
          >
            <i
              class="bi ${saved ? "bi-bookmark-fill" : "bi-bookmark"}"
              aria-hidden="true"
            ></i>
          </button>
        </div>
        <h3 id="${titleId}" class="h5">
          <a
            class="text-decoration-none"
            href="vacancy.html#id=${encodeURIComponent(jobId)}"
          >${escapeHTML(job.title)}</a>
        </h3>
        <p class="mb-2">${escapeHTML(job.company)}</p>
        <p class="fw-bold">${money(job.salary)}</p>
        <p class="small muted mb-0">
          ${escapeHTML(job.location)} · ${escapeHTML(job.format)} ·
          ${escapeHTML(job.experience)}
        </p>
        <p class="small mt-3 mb-0">${escapeHTML(job.description)}</p>
      </div>
    </article>
  `;
}

function getSearchQuery() {
  return `${document.querySelector("#query").value} ${
    document.querySelector("#location")?.value || ""
  }`
    .trim()
    .toLocaleLowerCase("ru");
}

function renderJobList(jobs, container) {
  const query = getSearchQuery();
  const industry = document.querySelector("#industry").value;
  const experience = document.querySelector("#experience").value;
  const minSalary = Number(document.querySelector("#salary").value) || 0;
  const formats = [...document.querySelectorAll(".filter-format:checked")].map(
    (input) => input.value,
  );

  let found = jobs.filter(
    (job) =>
      (!query ||
        query.split(/\s+/).every((term) =>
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

  if (sort === "salary") {
    found = [...found].sort((a, b) => b.salary - a.salary);
  }

  if (sort === "title") {
    found = [...found].sort((a, b) => a.title.localeCompare(b.title, "ru"));
  }

  document.querySelector("#resultCount").textContent =
    `Найдено вакансий: ${found.length}`;
  document.querySelector("#emptyState").hidden = found.length > 0;

  const savedIds = JSON.parse(
    localStorage.getItem("careerly-saved-jobs") || "[]",
  );
  container.innerHTML = found
    .map((job) => renderJobCard(job, savedIds))
    .join("");
  container.setAttribute("aria-busy", "false");

  container.querySelectorAll(".save-job").forEach((button) => {
    button.addEventListener("click", () => {
      const saved = JSON.parse(
        localStorage.getItem("careerly-saved-jobs") || "[]",
      );
      const id = String(button.dataset.id);
      const next = saved.includes(id)
        ? saved.filter((item) => item !== id)
        : [...saved, id];
      const isSaved = next.includes(id);

      localStorage.setItem("careerly-saved-jobs", JSON.stringify(next));
      button.classList.toggle("btn-warning", isSaved);
      button.classList.toggle("btn-outline-secondary", !isSaved);
      button.innerHTML = `
        <i
          class="bi ${isSaved ? "bi-bookmark-fill" : "bi-bookmark"}"
          aria-hidden="true"
        ></i>
      `;
      button.setAttribute(
        "aria-label",
        isSaved ? "Убрать из сохранённого" : "Сохранить вакансию",
      );
      button.setAttribute("aria-pressed", String(isSaved));
      announce(
        isSaved
          ? "Вакансия сохранена."
          : "Вакансия удалена из сохранённых.",
        "success",
      );
    });
  });
}

async function loadJobs() {
  const container = document.querySelector("#jobList");

  if (!container) {
    return;
  }

  const status = document.querySelector("[data-status]");
  container.setAttribute("aria-busy", "true");

  try {
    const jobs = await apiRequest("/jobs");

    if (status) {
      status.className = "status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      status.setAttribute("aria-atomic", "true");
      status.textContent = `${jobs.length} вакансий загружено из API`;
    }

    const render = () => renderJobList(jobs, container);

    ["query", "location"].forEach((id) => {
      document.querySelector(`#${id}`)?.addEventListener("input", render);
    });
    ["industry", "experience", "salary", "sortJobs"].forEach((id) => {
      document.querySelector(`#${id}`)?.addEventListener("change", render);
    });
    document.querySelectorAll(".filter-format").forEach((input) => {
      input.addEventListener("change", render);
    });
    document.querySelector("#resetFilters")?.addEventListener("click", () => {
      document.querySelector("#filters").reset();
      render();
    });
    document
      .querySelector("#heroSearchForm")
      ?.addEventListener("submit", (event) => {
        event.preventDefault();
        const behavior = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches
          ? "auto"
          : "smooth";
        document.querySelector("#jobs").scrollIntoView({ behavior });
        render();
      });

    render();
  } catch (error) {
    container.setAttribute("aria-busy", "false");
    announce(
      `Не удалось подключиться к API (${API_URL}). Убедитесь, что в терминале запущена команда npm run api, затем обновите страницу.`,
      "warning",
    );
  }
}

function setupAuthForm(form, endpoint, getPayload, onSuccess) {
  if (!form) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setFormBusy(form, true);

    try {
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(getPayload(form)),
      });
      localStorage.setItem("careerly-token", data.accessToken);
      localStorage.setItem("careerly-user", JSON.stringify(data.user));
      onSuccess(data.user);
    } catch (error) {
      announce(error.message);
    } finally {
      setFormBusy(form, false);
    }
  });
}

function setupProfileForm() {
  const form = document.querySelector("#profileForm");

  if (!form) {
    return;
  }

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

  if (saved.title) {
    title.textContent = saved.title;
  }
  if (saved.skills) {
    skills.textContent = saved.skills;
  }
  if (saved.salary) {
    salary.textContent = money(saved.salary);
  }
  renderSkillBadges(skills.textContent);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    setFormBusy(form, true);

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
    setFormBusy(form, false);
  });

  document
    .querySelector('[data-bs-target="#editProfile"]')
    ?.addEventListener("click", () => {
      editTitle.value = title.textContent;
      editSkills.value = skills.textContent;
      editSalary.value = String(
        Number(salary.textContent.replace(/\D/g, "")) || 180000,
      );
    });
}

async function loadProfileLists() {
  const savedContainer = document.querySelector("#savedJobs");
  const applicationsContainer = document.querySelector("#myApplications");

  if (!savedContainer && !applicationsContainer) {
    return;
  }

  savedContainer?.setAttribute("aria-busy", "true");
  applicationsContainer?.setAttribute("aria-busy", "true");

  try {
    const jobs = await apiRequest("/jobs");
    const user = currentUser();
    const savedIds = JSON.parse(
      localStorage.getItem("careerly-saved-jobs") || "[]",
    );
    const savedJobs = jobs.filter((job) => savedIds.includes(String(job.id)));
    const savedMarkup = savedJobs.length
      ? `<ul class="list-unstyled mb-0" aria-label="Список сохранённых вакансий">${savedJobs
          .map(
            (job) =>
              `<li class="mb-2"><a href="vacancy.html#id=${encodeURIComponent(job.id)}">${escapeHTML(job.title)}</a></li>`,
          )
          .join("")}</ul>`
      : '<p class="mb-0">Пока нет сохранённых вакансий.</p>';

    if (savedContainer) {
      savedContainer.innerHTML = savedMarkup;
      savedContainer.setAttribute("aria-busy", "false");
    }

    const applications = await apiRequest(
      `/applications?userId=${encodeURIComponent(user.id)}`,
    );
    const mine = applications.filter(
      (application) => String(application.userId) === String(user.id),
    );
    const applicationsMarkup = mine.length
      ? `<ul class="list-unstyled mb-0" aria-label="Список откликов">${mine
          .map((application) => {
            const job = jobs.find(
              (item) => String(item.id) === String(application.jobId),
            );
            return job
              ? `<li class="mb-2"><a href="vacancy.html#id=${encodeURIComponent(job.id)}">${escapeHTML(job.title)}</a> <span class="text-secondary">— отклик отправлен</span></li>`
              : "";
          })
          .join("")}</ul>`
      : '<p class="text-secondary mb-0">Вы ещё не откликались на вакансии.</p>';

    if (applicationsContainer) {
      applicationsContainer.innerHTML = applicationsMarkup;
      applicationsContainer.setAttribute("aria-busy", "false");
    }
  } catch (error) {
    savedContainer?.setAttribute("aria-busy", "false");
    applicationsContainer?.setAttribute("aria-busy", "false");
    announce(`Не удалось загрузить отклики: ${error.message}`, "warning");
  }
}

async function renderEmployerJobs() {
  const holder = document.querySelector("#employerJobs");

  if (!holder) {
    return;
  }

  holder.setAttribute("aria-busy", "true");
  const [jobs, applications] = await Promise.all([
    apiRequest("/jobs"),
    apiRequest("/applications"),
  ]);
  const user = currentUser();
  const managedJobs = jobs.filter(
    (job) => !job.userId || String(job.userId) === String(user.id),
  );

  if (!managedJobs.length) {
    holder.innerHTML =
      '<p class="text-secondary mb-0">Пока нет опубликованных вакансий.</p>';
    holder.setAttribute("aria-busy", "false");
    return;
  }

  holder.innerHTML = managedJobs
    .map((job) => {
      const count = applications.filter(
        (application) => String(application.jobId) === String(job.id),
      ).length;
      const titleId = `employer-job-title-${escapeHTML(job.id)}`;

      return `
        <div class="col-md-6">
          <article class="card-job p-3" aria-labelledby="${titleId}">
            <h3 id="${titleId}" class="h6">
              <a href="vacancy.html#id=${encodeURIComponent(job.id)}">
                ${escapeHTML(job.title)}
              </a>
            </h3>
            <p class="small text-secondary mb-1">
              ${escapeHTML(job.company)} · ${money(job.salary)}
            </p>
            <span class="badge text-bg-light" aria-label="Откликов: ${count}">
              Откликов: ${count}
            </span>
          </article>
        </div>
      `;
    })
    .join("");
  holder.setAttribute("aria-busy", "false");
}

function setupNewJobForm() {
  const form = document.querySelector("#newJobForm");

  if (!form) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setFormBusy(form, true);
    const user = currentUser();

    try {
      await apiRequest("/jobs", {
        method: "POST",
        body: JSON.stringify({
          title: form.elements.title.value.trim(),
          company: form.elements.company.value.trim(),
          salary: Number(form.elements.salary.value),
          description: form.elements.description.value.trim(),
          industry: "other",
          format: "В офисе",
          experience: "Любой опыт",
          location: "Не указано",
          userId: user.id,
        }),
      });
      form.reset();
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
    } finally {
      setFormBusy(form, false);
    }
  });
}

async function loadVacancy() {
  const vacancy = document.querySelector("#vacancy");

  if (!vacancy) {
    return;
  }

  const applyButton = document.querySelector("#applyJob");
  const loginLink = document.querySelector("#loginToApply");

  try {
    const id =
      new URLSearchParams(location.hash.slice(1)).get("id") ||
      new URLSearchParams(location.search).get("id");

    if (!id) {
      throw new Error("Выберите вакансию из списка.");
    }

    const jobs = await apiRequest("/jobs");
    const job = jobs.find((item) => String(item.id) === id);

    if (!job) {
      throw new Error(
        `Вакансия с номером ${id} не найдена. Вернитесь к списку вакансий.`,
      );
    }

    document.querySelector("#vacancyTitle").textContent = job.title;
    document.querySelector("#vacancyCompany").textContent = job.company;
    document.querySelector("#vacancySalary").textContent = money(job.salary);
    document.querySelector("#vacancyDetails").textContent = job.description;

    if (authToken()) {
      applyButton.hidden = false;
      loginLink.hidden = true;
    } else {
      loginLink.href = `login.html?return=${encodeURIComponent(
        `vacancy.html#id=${id}`,
      )}`;
      loginLink.hidden = false;
      applyButton.hidden = true;
    }
  } catch (error) {
    announce(error.message);
  }
}

function setupApplyButton() {
  const applyButton = document.querySelector("#applyJob");

  if (!applyButton) {
    return;
  }

  applyButton.addEventListener("click", async () => {
    const user = currentUser();
    const id =
      new URLSearchParams(location.hash.slice(1)).get("id") ||
      new URLSearchParams(location.search).get("id");

    applyButton.disabled = true;
    applyButton.setAttribute("aria-busy", "true");

    try {
      const applications = await apiRequest(
        `/applications?jobId=${encodeURIComponent(id)}&userId=${encodeURIComponent(
          user.id,
        )}`,
      );

      if (applications.length) {
        announce("Вы уже откликались на эту вакансию.", "warning");
        applyButton.textContent = "Вы уже откликались";
        return;
      }

      await apiRequest("/applications", {
        method: "POST",
        body: JSON.stringify({
          jobId: Number(id),
          userId: user.id,
          createdAt: new Date().toISOString(),
        }),
      });
      announce("Отклик отправлен работодателю.", "success");
      applyButton.textContent = "Вы откликнулись";
    } catch (error) {
      announce(`Не удалось отправить отклик: ${error.message}`);
      applyButton.disabled = false;
    } finally {
      applyButton.setAttribute("aria-busy", "false");
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  document.querySelectorAll("form").forEach(prepareAccessibleForm);
  setAuthNavigation();
  setupLogout();

  const loginForm = document.querySelector("#loginForm");
  setupAuthForm(
    loginForm,
    "/login",
    (form) => ({
      email: form.elements.email.value,
      password: form.elements.password.value,
    }),
    (user) => {
      const target =
        new URLSearchParams(location.search).get("return") ||
        (user.role === "employer" ? "employer.html" : "profile.html");
      window.location.href = target;
    },
  );

  const registerForm = document.querySelector("#registerForm");
  setupAuthForm(
    registerForm,
    "/register",
    (form) => ({
      name: form.elements.name.value,
      email: form.elements.email.value,
      password: form.elements.password.value,
      role: form.elements.role.value,
    }),
    (user) => {
      window.location.href =
        user.role === "employer" ? "employer.html" : "profile.html";
    },
  );

  const profileHeading = document.querySelector("#userName");
  if (profileHeading) {
    if (!authToken()) {
      window.location.replace("login.html");
      return;
    }

    const user = currentUser();
    profileHeading.textContent = user?.name || "Соискатель";
    document.querySelector("#userEmail").textContent = user?.email || "";
    setupProfileForm();
    await loadProfileLists();
  }

  const employerName = document.querySelector("#employerName");
  if (employerName) {
    if (!authToken()) {
      window.location.replace("login.html");
      return;
    }

    const user = currentUser();
    employerName.textContent = user?.name || "работодатель";
    setupNewJobForm();

    try {
      await renderEmployerJobs();
    } catch (error) {
      announce(error.message);
    }
  }

  if (document.querySelector("#jobList")) {
    await loadJobs();
  }

  await loadVacancy();
  setupApplyButton();
});
