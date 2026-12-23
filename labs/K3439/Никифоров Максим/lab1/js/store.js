import { vacancies } from "./seed.js";

function read() {
  const saved = localStorage.getItem("vacancies");
  if (saved) return JSON.parse(saved);
  return { users: [], jobs: vacancies };
}

function save(db) {
  localStorage.setItem("vacancies", JSON.stringify(db));
}

function active(db) {
  return db.users.find((u) => u.id === sessionStorage.getItem("current"));
}

function session(user) {
  sessionStorage.setItem("current", user.id);
  return user;
}

export const store = {
  current: () => active(read()),

  register(name, email, role) {
    const db = read();
    const users = db.users;
    if (users.some(user => user.email === email)) {
      throw Error("Эта почта уже зарегистрирована.");
    }

    const user = { id: String(Date.now()), name, email, role };
    users.push(user);
    save(db);
    return session(user);
  },

  login(email) {
    const users = read().users;
    const user = users.find(user => user.email === email);
    if (!user) throw Error("Аккаунт с такой почтой не найден.");
    return session(user);
  },

  logout() {
    sessionStorage.removeItem("current");
  },

  saveResume(resume) {
    const db = read();
    active(db).resume = resume;
    save(db);
  },

  list: () => read().jobs,
  get: (id) => read().jobs.find((j) => j.id === id),
  saveJob(job, id) {
    const db = read();
    const user = active(db);
    const data = { ...job, owner: user.id, company: user.name };
    if (id) {
      const old = db.jobs.find((j) => j.id === id && j.owner === user.id);
      if (!old) throw Error("Вакансия не найдена.");
      Object.assign(old, data);
    } else db.jobs.unshift({ ...data, id: Date.now() });
    save(db);
  },

  remove(id) {
    const db = read();
    const user = active(db);
    db.jobs = db.jobs.filter((job) => job.id !== id || job.owner !== user.id);
    save(db);
  },
};
