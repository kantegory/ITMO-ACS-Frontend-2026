import { appendListItems, renderProfileRecipes } from "./recipe-views.js";

export function setupRecipeSocial(recipe) {
  const actions = document.getElementById("member-actions");
  const saveButton = document.getElementById("save-recipe");
  const likeButton = document.getElementById("like-recipe");
  const followButton = document.getElementById("follow-recipe-author");
  const likeCounts = document.querySelectorAll("[data-like-count]");
  const actionError = document.getElementById("recipe-action-error");
  const commentForm = document.getElementById("comment-form");
  const commentInput = document.getElementById("comment-text");
  const commentList = document.getElementById("recipe-comments");
  const commentError = document.getElementById("comment-error");

  function renderActions() {
    const user = recipeData.getDemoUser();
    const { likes, liked, saved, following } = recipeData.getRecipeActions(recipe, user);
    likeCounts.forEach((count) => {
      count.textContent = likes;
    });
    actions.hidden = !user;
    commentForm.hidden = !user;

    if (!user) {
      actionError.hidden = true;
      return;
    }

    likeButton.setAttribute("aria-pressed", String(liked));
    likeButton.classList.toggle("active", liked);
    saveButton.textContent = saved ? "Убрать из сохранённых" : "Сохранить";
    followButton.textContent = following ? "Отписаться" : "Подписаться";
  }

  function renderComments() {
    const comments = recipeData.getRecipeComments(recipe);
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
    document.getElementById("comments-empty").hidden = comments.length > 0;
  }

  function applyAction(action) {
    const user = recipeData.getDemoUser();
    if (!user) {
      return;
    }

    try {
      action(recipe, user);
    } catch {
      actionError.hidden = false;
      return;
    }

    actionError.hidden = true;
    renderActions();
  }

  saveButton.addEventListener("click", () => applyAction(recipeData.toggleSaved));
  likeButton.addEventListener("click", () => applyAction(recipeData.toggleLike));
  followButton.addEventListener("click", () => applyAction(recipeData.toggleFollow));

  commentInput.addEventListener("input", () => commentInput.setCustomValidity(""));
  commentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const user = recipeData.getDemoUser();
    const text = commentInput.value.trim();

    if (!user) {
      return;
    }

    if (!text) {
      commentInput.setCustomValidity("Введите комментарий.");
      commentInput.reportValidity();
      return;
    }

    try {
      recipeData.addComment(recipe, user, text);
    } catch {
      commentError.hidden = false;
      return;
    }

    commentError.hidden = true;
    commentForm.reset();
    renderComments();
  });

  return () => {
    renderActions();
    renderComments();
  };
}

function renderProfileSocial() {
  const user = recipeData.getDemoUser();
  if (!user) {
    return;
  }

  const { saved, published, following } = recipeData.getProfileLists(user, recipes);

  renderProfileRecipes(document.getElementById("saved-recipes"), saved);
  renderProfileRecipes(document.getElementById("published-recipes"), published);
  const followedList = document.getElementById("followed-authors");
  followedList.replaceChildren();
  appendListItems(followedList, following);

  document.getElementById("saved-empty").hidden = saved.length > 0;
  document.getElementById("published-empty").hidden = published.length > 0;
  document.getElementById("following-empty").hidden = following.length > 0;
}

export function watchSocialView(render) {
  render();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      render();
    }
  });
  recipeData.onStorageChange(render);
}

if (document.getElementById("saved-recipes")) {
  watchSocialView(renderProfileSocial);
}
