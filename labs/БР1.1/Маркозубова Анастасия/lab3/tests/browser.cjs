const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..");
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "finderjobs-lab3-"));
const database = path.join(temporary, "db.json");
fs.copyFileSync(path.join(root, "db.json"), database);
const processes = [];
let browser;
let output = "";
const base = "http://127.0.0.1:5178";
const apiBase = "http://127.0.0.1:3101";
const screenshots = path.join(root, "screenshots");
fs.mkdirSync(screenshots, { recursive: true });
function launch(args, env = {}) {
  const child = spawn(process.execPath, args, {
    cwd: root,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (data) => {
    output += data;
  });
  child.stderr.on("data", (data) => {
    output += data;
  });
  processes.push(child);
  return child;
}
async function waitFor(url) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (processes.some((child) => child.exitCode !== null)) throw Error(output);
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw Error(`Сервер не запустился: ${url}\n${output}`);
}
async function visible(locator) {
  await locator.waitFor({ state: "visible", timeout: 10000 });
}
async function fill(page, fields) {
  for (const [name, value] of Object.entries(fields))
    await page.locator("#" + name).fill(value);
}
async function login(page, email) {
  await page.goto(base + "/login");
  await fill(page, { email, password: "Test1234!" });
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await page.waitForURL(/\/(profile|employer)$/);
}
async function register(page, role) {
  await page.goto(base + "/register");
  await fill(page, {
    firstname: "Тест",
    lastname: "Пользователь",
    email: role + "@lab3.local",
    password: "Test1234!",
    confirm: "different",
  });
  await page.locator("#role").selectOption(role);
  await page
    .getByRole("button", { name: "Зарегистрироваться", exact: true })
    .click();
  await visible(
    page.getByRole("alert").filter({ hasText: "Пароли не совпадают." }),
  );
  await page.locator("#confirm").fill("Test1234!");
  await page
    .getByRole("button", { name: "Зарегистрироваться", exact: true })
    .click();
  await page.waitForURL(
    "**/" + (role === "candidate" ? "profile" : "employer"),
  );
}

(async () => {
  launch(["server.cjs"], { PORT: "3101", DB_FILE: database });
  launch(["node_modules/vite/bin/vite.js", "--host", "127.0.0.1"], {
    WEB_PORT: "5178",
    API_TARGET: apiBase,
  });
  await Promise.all([waitFor(apiBase + "/vacancies"), waitFor(base)]);
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const save = (name) =>
    page.screenshot({
      path: path.join(screenshots, name + ".png"),
      fullPage: true,
    });
  await page.goto(base);
  await visible(page.getByRole("heading", { name: /Найдите работу/ }));
  await visible(page.locator(".home-vacancies .vacancy-card").first());
  await save("01-home");
  await page.goto(base + "/profile");
  await page.waitForURL("**/login?next=**");
  await register(page, "employer");
  await visible(page.locator("#title"));
  await fill(page, {
    title: "Vue инженер ЛР3",
    companyName: "Компания ЛР3",
    salary: "160000",
    description: "Разработка SPA и интеграция с API.",
    requirements: "Vue 3\nJavaScript",
  });
  await page
    .getByRole("button", { name: "Сохранить вакансию", exact: true })
    .click();
  await visible(page.getByText("Вакансия сохранена.", { exact: true }));
  let card = page
    .locator(".vacancy-card")
    .filter({ hasText: "Vue инженер ЛР3" });
  await card.getByRole("button", { name: "Изменить" }).click();
  await page.locator("#salary").fill("175000");
  await page
    .getByRole("button", { name: "Сохранить вакансию", exact: true })
    .click();
  await visible(card.getByText("175 000 ₽", { exact: true }));
  await save("02-employer");
  const created = (
    await (
      await fetch(
        apiBase + "/vacancies?q=" + encodeURIComponent("Vue инженер ЛР3"),
      )
    ).json()
  )[0];
  await page.locator("#logout").click();
  await register(page, "candidate");
  await visible(page.locator("#resume"));
  await fill(page, {
    title: "Vue-разработчик",
    city: "Санкт-Петербург",
    salary: "140000",
    skills: "Vue, JavaScript",
    education: "ИТМО",
    experience: "Учебные проекты",
  });
  await page.getByRole("button", { name: "Сохранить резюме" }).click();
  await visible(page.getByText("Резюме сохранено.", { exact: true }));
  await page.reload();
  await visible(page.locator("#resume"));
  assert.equal(await page.locator("#title").inputValue(), "Vue-разработчик");
  await save("03-profile");
  const documentId = await page.evaluate(() => {
    window.documentMarker = "same-document";
    return window.documentMarker;
  });
  await page.getByRole("link", { name: "Вакансии", exact: true }).click();
  await visible(page.locator("#query"));
  assert.equal(await page.evaluate(() => window.documentMarker), documentId);
  await fill(page, { query: "Vue инженер ЛР3", salary: "170000" });
  await page.locator("#industry").selectOption("IT");
  await page.locator("#experience").selectOption("Без опыта");
  await page.getByRole("button", { name: "Найти", exact: true }).click();
  await visible(page.getByText("Найдено: 1", { exact: true }));
  await save("04-search");
  await page.getByRole("link", { name: "Подробнее", exact: true }).click();
  await visible(page.locator("#apply"));
  await page.locator("#apply").click();
  await visible(page.getByText("Отклик отправлен.", { exact: true }));
  await save("05-vacancy");
  assert.equal(await page.locator("#apply").isDisabled(), true);
  const tokenCandidate = await page.evaluate(() =>
    localStorage.getItem("finderjobs-token"),
  );
  const duplicate = await fetch(apiBase + "/applications", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + tokenCandidate,
    },
    body: JSON.stringify({ vacancyId: created.id }),
  });
  assert.equal(duplicate.status, 409);
  const forbidden = await fetch(apiBase + "/vacancies/" + created.id, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + tokenCandidate },
  });
  assert.equal(forbidden.status, 403);
  const anonymous = await fetch(apiBase + "/resumes");
  assert.equal(anonymous.status, 401);
  assert.equal((await fetch(apiBase + "/db")).status, 404);
  await page.goto(base + "/employer");
  await page.waitForURL("**/profile");
  await page.goto(base + "/applications");
  await visible(
    page.getByRole("heading", { name: "Vue инженер ЛР3", exact: true }),
  );
  await page.locator("#logout").click();
  await login(page, "employer@lab3.local");
  await page.getByRole("link", { name: "Отклики", exact: true }).click();
  await visible(page.getByText("Тест Пользователь", { exact: true }));
  await save("06-applications");
  await page.getByRole("link", { name: "Сотрудники", exact: true }).click();
  await visible(
    page.getByRole("link", { name: "Тест Пользователь", exact: true }),
  );
  await page.locator("#candidate-query").fill("Vue");
  await page
    .getByRole("link", { name: "Тест Пользователь", exact: true })
    .click();
  await visible(
    page.getByRole("heading", { name: "Тест Пользователь", exact: true }),
  );
  await page.goto(base + "/employer");
  card = page.locator(".vacancy-card").filter({ hasText: "Vue инженер ЛР3" });
  await visible(card);
  page.once("dialog", (dialog) => dialog.accept());
  await card.getByRole("button", { name: "Удалить" }).click();
  await visible(page.getByText("Вакансия удалена.", { exact: true }));
  assert.equal(
    await (
      await fetch(apiBase + "/vacancies/" + created.id)
    ).status,
    404,
  );
  await page.goto(base + "/vacancies?q=__nothing__");
  await visible(
    page.getByText("Ничего не найдено. Измените условия поиска.", {
      exact: true,
    }),
  );
  await page.route("**/api/vacancies*", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ message: "Сервис временно недоступен." }),
    }),
  );
  await page.goto(base + "/vacancies");
  await visible(
    page.getByRole("alert").filter({ hasText: "Сервис временно недоступен." }),
  );
  await page.unroute("**/api/vacancies*");
  await page.getByRole("button", { name: "Повторить запрос" }).click();
  await visible(page.locator(".vacancy-card").first());
  await page.goto(base + "/vacancies/missing");
  await visible(page.getByRole("alert"));
  await page.goto(base + "/unknown");
  await visible(page.getByRole("heading", { name: "Страница не найдена" }));
  await page.goto(base + "/");
  await page.getByRole("button", { name: "Тёмная тема", exact: true }).click();
  const theme = await page.locator("html").getAttribute("data-theme");
  await page.reload();
  await visible(page.locator("header"));
  assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(base + "/vacancies");
  await visible(page.locator(".vacancy-card").first());
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await save("07-mobile");
  await page.getByRole("button", { name: "Открыть меню", exact: true }).click();
  assert.equal(
    await page
      .getByRole("button", { name: "Открыть меню", exact: true })
      .getAttribute("aria-expanded"),
    "true",
  );
  await page.getByRole("link", { name: "Отклики", exact: true }).click();
  await page.waitForURL("**/applications");
  assert.equal(
    await page
      .getByRole("button", { name: "Открыть меню", exact: true })
      .getAttribute("aria-expanded"),
    "false",
  );
  await page.goto(base + "/");
  await visible(page.locator(".home-vacancies .vacancy-card").first());
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await save("08-home-mobile");
  await page.evaluate(() =>
    localStorage.setItem("finderjobs-token", "expired"),
  );
  await page.reload();
  await page.goto(base + "/employer");
  await page.waitForURL("**/login?next=**");
  assert.equal(
    await page.evaluate(() => localStorage.getItem("finderjobs-token")),
    null,
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: регистрация, валидация, вход, восстановление сессии, роли, CRUD вакансий, фильтры, резюме, поиск сотрудников, отклики, запрет дубликатов, API 401/403/404, ошибка сервера и повтор, SPA-навигация, тема, мобильный экран. Ошибок JavaScript нет.",
  );
  fs.writeFileSync(
    path.join(root, "verification.json"),
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        node: process.version,
        browser: browser.version(),
        viewport: [1440, 1000],
        mobileViewport: [375, 812],
        result: "PASS",
        javascriptErrors: errors,
      },
      null,
      2,
    ),
  );
})()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    for (const child of processes) child.kill();
    await Promise.all(
      processes.map((child) =>
        child.exitCode !== null
          ? Promise.resolve()
          : new Promise((resolve) => child.once("exit", resolve)),
      ),
    );
    fs.rmSync(temporary, { recursive: true, force: true });
  });
