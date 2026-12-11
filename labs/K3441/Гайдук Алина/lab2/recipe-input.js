import { difficulties, dishTypes, httpUrl } from "./assets/recipe-fields.js";

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function recipeVideo(source) {
  const url = new URL(source);
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  if (host === "rutube.ru") {
    const id = url.pathname.match(/^\/(?:video|play\/embed)\/([a-f\d]{32})\/?$/i)?.[1];
    if (id) return { source, embed: `https://rutube.ru/play/embed/${id}/` };
  }

  let youtubeId;
  if (host === "youtu.be") youtubeId = url.pathname.slice(1).replace(/\/$/, "");
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    youtubeId = url.pathname === "/watch" ? url.searchParams.get("v") : url.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)\/?$/)?.[1];
  }
  if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) {
    return { source, embed: `https://www.youtube-nocookie.com/embed/${youtubeId}` };
  }
  return { source };
}

export function readRecipeInput(body) {
  const { title, type, difficulty, minutes, ingredients, steps, photo, video } = body;
  if (!hasText(title) || title.trim().length > 120 || !dishTypes.includes(type) || !difficulties.includes(difficulty)) {
    throw new Error("Укажите название, тип блюда и сложность.");
  }
  if (!Number.isInteger(minutes) || minutes < 1) {
    throw new Error("Укажите время приготовления в минутах.");
  }
  if (!Array.isArray(ingredients) || !ingredients.length || !ingredients.every((item) => hasText(item?.name))) {
    throw new Error("Добавьте хотя бы один ингредиент.");
  }
  if (!Array.isArray(steps) || !steps.length || !steps.every(hasText)) {
    throw new Error("Добавьте хотя бы один шаг приготовления.");
  }

  const photoUrl = httpUrl(photo?.url);
  const videoUrl = httpUrl(video?.source);
  if ((photo && !photoUrl) || (video && !videoUrl)) {
    throw new Error("Введите ссылки на фото и видео, начинающиеся с http:// или https://.");
  }

  const recipe = {
    title: title.trim(), type, difficulty, minutes,
    ingredients: ingredients.map(({ name, amount }) => ({
      name: name.trim(),
      amount: typeof amount === "string" ? amount.trim() : "",
    })),
    steps: steps.map((step) => step.trim()),
  };
  if (photoUrl) {
    const description = hasText(photo.alt) ? photo.alt.trim().slice(0, 200) : recipe.title;
    recipe.photo = { url: photoUrl, alt: description };
  }
  if (videoUrl) recipe.video = recipeVideo(videoUrl);
  return recipe;
}
