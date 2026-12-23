import { store } from "./store.js";
import { start, card, showError } from "./ui.js";

start(async (user) => {
  const editor = document.getElementById("editor");
  const modal = new bootstrap.Modal(editor);
  const form = document.getElementById("job");
  const list = document.getElementById("jobs");
  const problem = document.getElementById("problem");
  const create = document.getElementById("create");
  const notice = document.getElementById("notice");
  let editingId = null;
  let opener = create;

  editor.addEventListener("shown.bs.modal", () => form.elements.title.focus());
  editor.addEventListener("hidden.bs.modal", () => opener.focus());

  document.getElementById("office").hidden = false;
  document.getElementById("identity").textContent = user.name;
  create.onclick = () => edit(null, create);

  function edit(job, button) {
    opener = button;
    editingId = job ? job.id : null;
    form.reset();
    problem.textContent = "";
    document.getElementById("editor-title").textContent =
      job ? "Изменить вакансию" : "Новая вакансия";
    if (job) {
      for (const field of form.elements) {
        if (field.name) field.value = job[field.name];
      }
    }
    modal.show();
  }

  async function render() {
    const jobs = await store.list();
    list.replaceChildren();
    for (const job of jobs) {
      if (job.userId !== user.id) continue;
      const item = card(job);
      const actions = document.createElement("div");
      actions.className = "mt-2";

      const change = document.createElement("button");
      change.className = "btn btn-outline-dark me-2";
      change.textContent = "Изменить";
      change.onclick = () => edit(job, change);

      const remove = document.createElement("button");
      remove.className = "btn btn-outline-danger";
      remove.textContent = "Удалить";
      remove.onclick = async () => {
        if (!confirm("Удалить вакансию?")) return;
        try {
          await store.remove(job.id);
          await render();
          notice.textContent = "Вакансия удалена.";
          create.focus();
        } catch (error) {
          showError(error);
        }
      };
      actions.append(change, remove);
      item.append(actions);
      list.append(item);
    }
    if (!list.children.length) list.textContent = "У вас пока нет вакансий.";
  }

  form.onsubmit = async (event) => {
    event.preventDefault();
    const job = Object.fromEntries(new FormData(form));
    job.salary = Number(job.salary);
    job.userId = user.id;
    job.company = user.name;
    try {
      await store.saveJob(job, editingId);
    } catch (error) {
      problem.textContent = error.message;
      return;
    }
    notice.textContent = editingId ? "Вакансия изменена." : "Вакансия добавлена.";
    opener = create;
    modal.hide();
    render().catch(showError);
  };
  await render();
}, "employer");
