import { request } from "./api.js";
import { renderCatalog } from "./recipe-views.js";

function normalizeSearch(text) {
  return text.toLocaleLowerCase("ru").replaceAll("ё", "е").trim().replace(/\s+/g, " ");
}

const searchForm = document.getElementById("catalog-search");
const ingredientSelect = searchForm.elements.namedItem("ingredient");
const catalogResults = document.getElementById("catalog-recipes");
const resultsTitle = document.getElementById("results-title");
const resultsCount = document.getElementById("recipe-count");
const emptyResults = document.getElementById("no-recipes");
const loadError = document.getElementById("catalog-error");
let indexedRecipes = null;

function updateCatalog() {
  if (!indexedRecipes) return;

  const fields = new FormData(searchForm);
  const query = normalizeSearch(fields.get("search"));
  const type = fields.get("type");
  const difficulty = fields.get("difficulty");
  const ingredient = fields.get("ingredient");
  const hasFilters = Boolean(query || type || difficulty || ingredient);

  const matchingRecipes = indexedRecipes.filter((item) =>
    item.title.includes(query) &&
    (!type || item.recipe.type === type) &&
    (!difficulty || item.recipe.difficulty === difficulty) &&
    (!ingredient || item.ingredients.includes(ingredient))
  ).map((item) => item.recipe);

  renderCatalog(catalogResults, matchingRecipes);
  resultsTitle.textContent = hasFilters ? "Результаты поиска" : "Все рецепты";
  resultsCount.textContent = (hasFilters ? "Найдено " : "Всего ") + matchingRecipes.length;
  emptyResults.hidden = matchingRecipes.length > 0;
}

async function loadCatalog() {
  resultsCount.textContent = "Загрузка…";
  loadError.hidden = true;
  try {
    const recipes = await request("/recipes");
    indexedRecipes = recipes.map((recipe) => ({
      recipe,
      title: normalizeSearch(recipe.title),
      ingredients: recipe.ingredients.flatMap((item) => item.filterNames ?? [item.name]),
    }));

    const ingredientNames = [...new Set(indexedRecipes.flatMap((item) => item.ingredients))]
      .sort((left, right) => left.localeCompare(right, "ru"));
    const selectedIngredient = ingredientSelect.value;
    ingredientSelect.options.length = 1;
    for (const name of ingredientNames) {
      ingredientSelect.add(new Option(name, name));
    }
    if (ingredientNames.includes(selectedIngredient)) ingredientSelect.value = selectedIngredient;

    updateCatalog();
  } catch {
    resultsCount.textContent = "";
    loadError.hidden = false;
  }
}

searchForm.addEventListener("input", updateCatalog);
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  updateCatalog();
});
searchForm.addEventListener("reset", () => requestAnimationFrame(updateCatalog));
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    loadCatalog();
  }
});
loadCatalog();
