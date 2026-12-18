export const types = {
  main: 'Основное блюдо',
  soup: 'Суп',
  salad: 'Салат',
  snack: 'Закуска',
  dessert: 'Десерт',
  breakfast: 'Завтрак',
}
export const difficulties = { easy: 'Просто', medium: 'Средне', hard: 'Сложно' }
export const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .replaceAll('ё', 'е')
    .trim()
export function filterRecipes(recipes, filters) {
  const result = recipes.filter(
    (recipe) =>
      normalize(recipe.title).includes(normalize(filters.query)) &&
      (!filters.time || recipe.minutes <= Number(filters.time)) &&
      (!filters.type || recipe.type === filters.type) &&
      (!filters.difficulty || recipe.difficulty === filters.difficulty) &&
      filters.ingredients.every((id) => recipe.ingredients.includes(id)),
  )
  return result.sort((a, b) =>
    filters.sort === 'time'
      ? a.minutes - b.minutes
      : String(b.date).localeCompare(String(a.date)),
  )
}
export function youtubeId(value) {
  if (!value.trim()) return ''
  try {
    const url = new URL(value)
    let id = ''
    if (url.hostname === 'youtu.be') id = url.pathname.slice(1)
    if (['youtube.com', 'www.youtube.com'].includes(url.hostname))
      id = url.searchParams.get('v') || ''
    if (/^[\w-]{11}$/.test(id)) return id
  } catch {
    /* Ниже возвращаем понятную ошибку. */
  }
  throw new Error(
    'Укажите ссылку на видео YouTube вида youtube.com/watch?v=… или youtu.be/…',
  )
}
export async function readPhoto(file) {
  if (!file) return ''
  if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    file.size > 1024 * 1024
  )
    throw new Error('Фото: JPG, PNG или WebP, до 1 МБ.')
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Не удалось прочитать фото.'))
    reader.readAsDataURL(file)
  })
}
