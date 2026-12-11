import { httpUrl } from "./recipe-fields.js";

function recipeUrl(recipe) {
  return "recipe.html?id=" + recipe.id;
}

function photoUrl(recipe) {
  if (recipe.photo?.file) return "assets/photos/" + encodeURIComponent(recipe.photo.file);
  return httpUrl(recipe.photo?.url);
}

function renderListPhoto(image, recipe) {
  const source = photoUrl(recipe);
  image.hidden = !source;
  if (source) image.src = source;
}

export function renderCatalog(catalog, matchingRecipes) {
  const template = document.getElementById("recipe-card");
  const cards = document.createDocumentFragment();

  for (const recipe of matchingRecipes) {
    const card = template.content.cloneNode(true);
    const link = card.querySelector("a");
    link.href = recipeUrl(recipe);
    link.textContent = recipe.title;

    renderListPhoto(card.querySelector("img"), recipe);
    card.querySelector(".recipe-type").textContent = recipe.type;
    card.querySelector("[data-recipe-difficulty]").textContent = recipe.difficulty;
    card.querySelector("[data-recipe-duration]").textContent = recipe.minutes + " мин";
    card.querySelector("[data-recipe-author]").textContent = recipe.author;

    cards.append(card);
  }

  catalog.replaceChildren(cards);
}

export function appendListItems(list, items) {
  for (const item of items) {
    const entry = document.createElement("li");
    entry.textContent = item;
    list.append(entry);
  }
}

export function renderRecipe(details, recipe) {
  document.title = recipe.title + " · Рецепты";
  document.getElementById("recipe-title").textContent = recipe.title;
  document.getElementById("recipe-type").textContent = recipe.type;
  details.querySelector("[data-recipe-author]").textContent = recipe.author;
  details.querySelector("[data-recipe-difficulty]").textContent = recipe.difficulty;
  details.querySelector("[data-recipe-duration]").textContent = recipe.minutes + " мин";

  const imageSource = photoUrl(recipe);
  document.getElementById("recipe-figure").hidden = !imageSource;
  document.getElementById("recipe-ingredients-column").classList.toggle("col-md-5", Boolean(imageSource));
  if (imageSource) {
    const photo = document.getElementById("recipe-photo");
    photo.src = imageSource;
    const description = typeof recipe.photo.alt === "string" ? recipe.photo.alt.trim() : "";
    photo.alt = description || recipe.title;
  }

  const creditUrl = httpUrl(recipe.photo?.source);
  const licenseUrl = httpUrl(recipe.photo?.licenseUrl);
  document.getElementById("photo-attribution").hidden = !creditUrl || !licenseUrl;
  if (creditUrl && licenseUrl) {
    const credit = document.getElementById("photo-credit");
    credit.href = creditUrl;
    credit.textContent = "Фото: " + recipe.photo.author;
    const license = document.getElementById("photo-license");
    license.href = licenseUrl;
    license.textContent = recipe.photo.license;
  }

  const videoSource = httpUrl(recipe.video?.source);
  const videoEmbed = httpUrl(recipe.video?.embed);
  document.getElementById("recipe-video-section").hidden = !videoSource;
  document.getElementById("recipe-video-frame").hidden = !videoEmbed;
  if (videoSource) document.getElementById("video-source").href = videoSource;
  if (videoEmbed) {
    const video = document.getElementById("recipe-video");
    video.src = videoEmbed;
    video.title = "Видеорецепт «" + recipe.title + "»";
  }

  const ingredients = recipe.ingredients.map(({ name, amount }) => amount ? name + " — " + amount : name);
  appendListItems(document.getElementById("recipe-ingredients"), ingredients);
  appendListItems(document.getElementById("recipe-steps"), recipe.steps);
  details.hidden = false;
}

export function renderProfileRecipes(list, items) {
  const template = document.getElementById("profile-recipe");
  const entries = document.createDocumentFragment();

  for (const recipe of items) {
    const entry = template.content.cloneNode(true);
    const link = entry.querySelector("a");
    link.href = recipeUrl(recipe);
    link.textContent = recipe.title;
    renderListPhoto(entry.querySelector("img"), recipe);
    entry.querySelector("[data-recipe-type]").textContent = recipe.type;
    entry.querySelector("[data-recipe-duration]").textContent = recipe.minutes + " мин";
    entries.append(entry);
  }

  list.replaceChildren(entries);
}

