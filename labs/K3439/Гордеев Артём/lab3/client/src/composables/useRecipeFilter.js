import { ref, computed } from 'vue'

export function useRecipeFilter(recipesRef) {
  const searchQuery = ref('')
  const selectedCategory = ref('all')
  const selectedDifficulty = ref('all')

  const filteredRecipes = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()
    const category = selectedCategory.value
    const difficulty = selectedDifficulty.value

    return recipesRef.value.filter((recipe) => {
      const matchQuery =
        !query ||
        recipe.title.toLowerCase().includes(query) ||
        (recipe.desc && recipe.desc.toLowerCase().includes(query))
      const matchCategory = category === 'all' || recipe.category === category
      const matchDifficulty = difficulty === 'all' || recipe.difficulty === difficulty
      return matchQuery && matchCategory && matchDifficulty
    })
  })

  function selectCategory(category) {
    selectedCategory.value = category
  }

  function resetFilters() {
    searchQuery.value = ''
    selectedCategory.value = 'all'
    selectedDifficulty.value = 'all'
  }

  return {
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    filteredRecipes,
    selectCategory,
    resetFilters
  }
}
