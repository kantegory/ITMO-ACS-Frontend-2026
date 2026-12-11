export const dishTypes = ['Завтрак', 'Суп', 'Салат', 'Основное блюдо', 'Десерт']
export const difficulties = ['Лёгкая', 'Средняя', 'Сложная']

export function recipePhotoUrl(photo) {
  if (photo?.file) return `/assets/photos/${encodeURIComponent(photo.file)}`
  return httpUrl(photo?.url)
}

export function httpUrl(value) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}
