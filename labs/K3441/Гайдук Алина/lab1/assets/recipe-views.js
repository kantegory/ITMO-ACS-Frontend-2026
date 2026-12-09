function recipeUrl(recipe) {
  return "recipe.html?id=" + recipe.id;
}

function photoUrl(recipe) {
  return "assets/photos/" + recipe.photo.file;
}

function renderCatalog(catalog, matchingRecipes) {
  const template = document.getElementById("recipe-card");
  const cards = document.createDocumentFragment();

  for (const recipe of matchingRecipes) {
    const card = template.content.cloneNode(true);
    card.querySelector("a").href = recipeUrl(recipe);

    card.querySelector("img").src = photoUrl(recipe);
    card.querySelector(".recipe-type").textContent = recipe.type;
    card.querySelector(".card-title").textContent = recipe.title;
    card.querySelector(".recipe-card-meta").textContent =
      recipe.difficulty + " · " + recipe.minutes + " мин · " + recipe.author;

    cards.append(card);
  }

  catalog.replaceChildren(cards);
}

function appendListItems(list, items) {
  for (const item of items) {
    const entry = document.createElement("li");
    entry.textContent = item;
    list.append(entry);
  }
}

function findRequestedRecipe() {
  const requestedId = new URLSearchParams(location.search).get("id");
  return recipeData.findRecipe(requestedId ?? "1");
}

function renderRecipe(details, recipe) {
  if (!recipe) {
    document.getElementById("recipe-not-found").hidden = false;
    document.title = "Рецепт не найден · Рецепты";
    return;
  }

  document.title = recipe.title + " · Рецепты";
  document.getElementById("recipe-title").textContent = recipe.title;
  document.getElementById("recipe-type").textContent = recipe.type;
  document.getElementById("recipe-meta").textContent =
    recipe.author + " · " + recipe.difficulty + " · " + recipe.minutes + " мин";

  const photo = document.getElementById("recipe-photo");
  photo.src = photoUrl(recipe);
  photo.alt = recipe.photo.alt;

  const credit = document.getElementById("photo-credit");
  credit.href = recipe.photo.source;
  credit.textContent = "Фото: " + recipe.photo.author;

  const license = document.getElementById("photo-license");
  license.href = recipe.photo.licenseUrl;
  license.textContent = recipe.photo.license;

  const video = document.getElementById("recipe-video");
  video.src = recipe.video.embed;
  video.title = "Видеорецепт «" + recipe.title + "»";
  document.getElementById("video-source").href = recipe.video.source;

  const ingredients = recipe.ingredients.map(({ name, amount }) => name + " — " + amount);
  appendListItems(document.getElementById("recipe-ingredients"), ingredients);
  appendListItems(document.getElementById("recipe-steps"), recipe.steps);
  details.hidden = false;
}

function renderProfileRecipes(list, items) {
  const template = document.getElementById("profile-recipe");
  const entries = document.createDocumentFragment();

  for (const recipe of items) {
    const entry = template.content.cloneNode(true);
    entry.querySelector("a").href = recipeUrl(recipe);
    entry.querySelector("img").src = photoUrl(recipe);
    entry.querySelector(".profile-recipe-title").textContent = recipe.title;
    entry.querySelector(".profile-recipe-meta").textContent = recipe.type + " · " + recipe.minutes + " мин";
    entries.append(entry);
  }

  list.replaceChildren(entries);
}

const recipeDetails = document.getElementById("recipe-details");
const displayedRecipe = recipeDetails ? findRequestedRecipe() : null;
if (recipeDetails) {
  renderRecipe(recipeDetails, displayedRecipe);
}
