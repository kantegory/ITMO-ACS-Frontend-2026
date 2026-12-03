const CATEGORY_LABELS = {
  breakfast: 'Завтрак',
  lunch: 'Обед',
  dinner: 'Ужин',
  dessert: 'Десерт'
}

const CATEGORY_BADGES = {
  breakfast: 'bg-warning-subtle text-warning',
  lunch: 'bg-success-subtle text-success',
  dinner: 'bg-danger-subtle text-danger',
  dessert: 'bg-primary-subtle text-primary'
}

const DIFFICULTY_LABELS = {
  easy: 'Просто',
  medium: 'Средне',
  hard: 'Сложно'
}

const DIFFICULTY_BADGES = {
  easy: 'bg-info-subtle text-info',
  medium: 'bg-warning-subtle text-warning',
  hard: 'bg-danger-subtle text-danger'
}

export function useRecipeMeta() {
  function getCategoryLabel(category) {
    return CATEGORY_LABELS[category] || 'Блюдо'
  }

  function getCategoryBadgeClass(category) {
    return CATEGORY_BADGES[category] || 'bg-secondary-subtle text-secondary'
  }

  function getDifficultyLabel(difficulty) {
    return DIFFICULTY_LABELS[difficulty] || 'Средне'
  }

  function getDifficultyBadgeClass(difficulty) {
    return DIFFICULTY_BADGES[difficulty] || 'bg-secondary-subtle text-secondary'
  }

  function resolveImageUrl(path) {
    if (!path) return '/images/чизкейк.png'
    if (path.startsWith('http') || path.startsWith('/')) return path
    return `/${path}`
  }

  return {
    getCategoryLabel,
    getCategoryBadgeClass,
    getDifficultyLabel,
    getDifficultyBadgeClass,
    resolveImageUrl
  }
}
