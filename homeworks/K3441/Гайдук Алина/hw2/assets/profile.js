import { request } from "./api.js";
import { getCurrentUser, onUserChange, requestAsUser } from "./auth.js";
import { difficulties, dishTypes } from "./recipe-fields.js";
import { appendListItems, renderProfileRecipes } from "./recipe-views.js";

const form = document.getElementById("publish-recipe");
const publishButton = form.querySelector("button[type=submit]");
const publishStatus = document.getElementById("publish-status");
const publishError = document.getElementById("publish-error");
const profileLoading = document.getElementById("profile-loading");
const profileError = document.getElementById("profile-load-error");
const savedList = document.getElementById("saved-recipes");
const publishedList = document.getElementById("published-recipes");
const postsList = document.getElementById("published-posts");
const followingList = document.getElementById("followed-authors");
let profileLoad = 0;

for (const [field, values] of [["type", dishTypes], ["difficulty", difficulties]]) {
  const select = form.elements.namedItem(field);
  for (const value of values) select.add(new Option(value, value));
}

function renderPosts(posts) {
  const items = document.createDocumentFragment();
  for (const post of posts) {
    const item = document.createElement("li");
    const title = document.createElement("strong");
    const text = document.createElement("p");
    title.textContent = post.title;
    text.textContent = post.text;
    text.className = "text-body-secondary mb-0";
    item.append(title, text);
    items.append(item);
  }
  postsList.replaceChildren(items);
  postsList.hidden = posts.length === 0;
}

async function loadProfile() {
  const loadId = ++profileLoad;
  const user = getCurrentUser();
  if (!user) return;

  profileLoading.hidden = false;
  profileError.hidden = true;
  try {
    const [recipes, posts, saved, follows] = await Promise.all([
      request("/recipes"),
      request(`/posts?userId=${user.id}`),
      requestAsUser("/saved"),
      requestAsUser("/follows"),
    ]);
    if (loadId !== profileLoad) return;

    const recipesById = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    const savedRecipes = saved.map(({ recipeId }) => recipesById.get(recipeId)).filter(Boolean);
    const publishedRecipes = recipes.filter((recipe) => recipe.userId === user.id);
    const followedAuthors = follows.map((follow) => follow.author).filter(Boolean);

    renderProfileRecipes(savedList, savedRecipes);
    renderProfileRecipes(publishedList, publishedRecipes);
    renderPosts(posts);
    followingList.replaceChildren();
    appendListItems(followingList, followedAuthors);

    document.getElementById("saved-empty").hidden = savedRecipes.length > 0;
    document.getElementById("published-empty").hidden = publishedRecipes.length > 0 || posts.length > 0;
    document.getElementById("following-empty").hidden = followedAuthors.length > 0;
  } catch {
    if (loadId === profileLoad) profileError.hidden = false;
  } finally {
    if (loadId === profileLoad) profileLoading.hidden = true;
  }
}

function textLines(text) {
  return text.split("\n").map((line) => line.trim()).filter(Boolean);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!getCurrentUser() || publishButton.hasAttribute("aria-disabled")) return;

  const fields = new FormData(form);
  const ingredients = textLines(fields.get("ingredients")).map((line) => {
    const [name, ...amount] = line.split(/\s*[—–]\s*|\s+-\s+/);
    return { name, amount: amount.join(" — ") };
  });
  const body = {
    title: fields.get("title").trim(),
    type: fields.get("type"),
    difficulty: fields.get("difficulty"),
    minutes: Number(fields.get("minutes")),
    ingredients,
    steps: textLines(fields.get("steps")),
  };
  const photo = fields.get("photo").trim();
  const video = fields.get("video").trim();
  if (photo) body.photo = { url: photo, alt: fields.get("photoAlt").trim() };
  if (video) body.video = { source: video };

  publishButton.setAttribute("aria-disabled", "true");
  publishStatus.textContent = "";
  publishError.textContent = "";
  try {
    await requestAsUser("/recipes", { method: "POST", body });
    form.reset();
    publishStatus.textContent = "Рецепт опубликован.";
    await loadProfile();
  } catch (error) {
    publishError.textContent = error.status === 400 ? error.message : "Не удалось опубликовать рецепт. Попробуйте ещё раз.";
  } finally {
    publishButton.removeAttribute("aria-disabled");
  }
});

onUserChange(loadProfile);
loadProfile();
