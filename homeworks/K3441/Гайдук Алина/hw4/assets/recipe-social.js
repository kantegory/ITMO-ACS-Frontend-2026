import { request } from "./api.js";
import { getCurrentUser, onUserChange, requestAsUser } from "./auth.js";

export function setupRecipeSocial(recipe) {
  const memberActions = document.getElementById("member-actions");
  const actionStatus = document.getElementById("recipe-action-status");
  const actionError = document.getElementById("recipe-action-error");
  const commentForm = document.getElementById("comment-form");
  const commentInput = document.getElementById("comment-text");
  const commentSubmit = commentForm.querySelector("button[type=submit]");
  const commentStatus = document.getElementById("comment-status");
  const commentError = document.getElementById("comment-error");
  const commentList = document.getElementById("recipe-comments");
  const commentsEmpty = document.getElementById("comments-empty");
  const commentsLoadError = document.getElementById("comments-load-error");
  const likeCounts = document.querySelectorAll("[data-like-count]");
  const buttons = {
    saved: document.getElementById("save-recipe"),
    likes: document.getElementById("like-recipe"),
    follows: document.getElementById("follow-recipe-author"),
  };
  const saveLabel = buttons.saved.querySelector("[data-save-label]");
  const recipeFilter = `recipeId=${recipe.id}`;
  const commentsPath = `/comments?${recipeFilter}`;
  let records = { saved: [], likes: [], follows: [] };
  let actionsReady = false;
  let writingAction = false;
  let actionLoad = 0;
  let commentLoad = 0;

  function ownRecord(resource) {
    const user = getCurrentUser();
    return records[resource].find((record) => record.userId === user?.id);
  }

  function renderActions() {
    const user = getCurrentUser();
    const liked = Boolean(ownRecord("likes"));
    memberActions.hidden = !user;
    commentForm.hidden = !user;
    likeCounts.forEach((element) => { element.textContent = records.likes.length; });
    for (const button of Object.values(buttons)) {
      button.setAttribute("aria-disabled", String(!actionsReady || writingAction));
    }
    buttons.likes.setAttribute("aria-pressed", String(liked));
    buttons.likes.classList.toggle("active", liked);
    saveLabel.textContent = ownRecord("saved") ? "Убрать из сохранённых" : "Сохранить";
    buttons.follows.textContent = ownRecord("follows") ? "Отписаться" : "Подписаться";
    buttons.follows.hidden = !recipe.userId || recipe.userId === user?.id;
  }

  async function loadActions() {
    const loadId = ++actionLoad;
    const user = getCurrentUser();
    actionsReady = false;
    actionError.textContent = "";
    renderActions();
    try {
      const [likes, saved, follows] = await Promise.all([
        request(`/likes?${recipeFilter}`),
        user ? requestAsUser(`/saved?${recipeFilter}`) : [],
        user && !buttons.follows.hidden ? requestAsUser(`/follows?authorId=${recipe.userId}`) : [],
      ]);
      if (loadId !== actionLoad) return;
      records = { likes, saved, follows };
      actionsReady = true;
      renderActions();
    } catch {
      if (loadId !== actionLoad) return;
      actionError.textContent = "Не удалось загрузить действия. Обновите страницу, чтобы повторить.";
    }
  }

  async function toggle(resource) {
    const user = getCurrentUser();
    if (!user || !actionsReady || writingAction || buttons[resource].hidden) return;

    const previous = ownRecord(resource);
    const snapshot = records;
    writingAction = true;
    actionStatus.textContent = "";
    actionError.textContent = "";
    renderActions();
    try {
      if (previous) {
        await requestAsUser(`/${resource}/${previous.id}`, { method: "DELETE" });
        if (records === snapshot) records[resource] = records[resource].filter((record) => record.id !== previous.id);
      } else {
        const body = resource === "follows" ? { authorId: recipe.userId } : { recipeId: recipe.id };
        const record = await requestAsUser(`/${resource}`, { method: "POST", body });
        if (records === snapshot) records[resource].push(record);
      }
      if (resource === "saved" && getCurrentUser() === user) {
        actionStatus.textContent = previous ? "Рецепт удалён из сохранённых." : "Рецепт сохранён.";
      }
    } catch (error) {
      if (getCurrentUser() !== user) return;
      await loadActions();
      if (getCurrentUser() !== user) return;
      actionError.textContent = error.status === 400 ? error.message : "Не удалось выполнить действие. Попробуйте ещё раз.";
    } finally {
      writingAction = false;
      renderActions();
    }
  }

  async function loadComments() {
    const loadId = ++commentLoad;
    commentsLoadError.hidden = true;
    try {
      const comments = await request(commentsPath);
      if (loadId !== commentLoad) return;
      const items = document.createDocumentFragment();
      for (const comment of comments) {
        const item = document.createElement("li");
        const author = document.createElement("strong");
        const text = document.createElement("p");
        author.textContent = comment.author;
        text.className = "recipe-comment-text mb-0";
        text.textContent = comment.text;
        item.append(author, text);
        items.append(item);
      }
      commentList.replaceChildren(items);
      commentList.hidden = comments.length === 0;
      commentsEmpty.textContent = "Пока нет комментариев.";
      commentsEmpty.hidden = comments.length > 0;
    } catch {
      if (loadId !== commentLoad) return;
      commentsEmpty.hidden = true;
      commentsLoadError.hidden = false;
    }
  }

  for (const [resource, button] of Object.entries(buttons)) {
    button.addEventListener("click", () => toggle(resource));
  }

  commentInput.addEventListener("input", () => commentInput.setCustomValidity(""));
  commentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const user = getCurrentUser();
    if (!user || commentSubmit.hasAttribute("aria-disabled")) return;
    commentStatus.textContent = "";
    commentError.textContent = "";
    const text = commentInput.value.trim();
    if (!text) {
      commentInput.setCustomValidity("Введите комментарий.");
      commentInput.reportValidity();
      return;
    }

    commentSubmit.setAttribute("aria-disabled", "true");
    try {
      await requestAsUser("/comments", { method: "POST", body: { recipeId: recipe.id, text } });
      commentForm.reset();
      await loadComments();
      if (getCurrentUser() === user) commentStatus.textContent = "Комментарий отправлен.";
    } catch {
      if (getCurrentUser() === user) commentError.textContent = "Не удалось отправить комментарий. Попробуйте ещё раз.";
    } finally {
      commentSubmit.removeAttribute("aria-disabled");
    }
  });

  onUserChange(loadActions);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) loadComments();
  });
  loadActions();
  loadComments();
}
