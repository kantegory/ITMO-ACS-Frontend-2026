import { request } from "./api.js";
import { setupRecipeSocial } from "./recipe-social.js";
import { renderRecipe } from "./recipe-views.js";

function showRecipeNotFound() {
  document.getElementById("recipe-not-found").hidden = false;
  document.title = "Рецепт не найден · Рецепты";
}

async function loadRecipe() {
  const id = new URLSearchParams(location.search).get("id") ?? "1";
  if (!/^[1-9]\d*$/.test(id)) {
    showRecipeNotFound();
    return;
  }

  const loading = document.getElementById("recipe-loading");
  loading.hidden = false;

  let recipe;
  try {
    recipe = await request(`/recipes/${id}`);
    renderRecipe(document.getElementById("recipe-details"), recipe);
  } catch (error) {
    if (error.status === 404) {
      showRecipeNotFound();
    } else {
      document.getElementById("recipe-load-error").hidden = false;
      document.title = "Не удалось загрузить рецепт · Рецепты";
    }
    return;
  } finally {
    loading.hidden = true;
  }

  setupRecipeSocial(recipe);
}

loadRecipe();
