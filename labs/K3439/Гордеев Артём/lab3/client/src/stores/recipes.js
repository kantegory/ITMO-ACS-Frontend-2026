import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { recipesApi } from '@/api'

const DEFAULT_STEPS = [
  {
    title: 'Подготовка ингредиентов',
    text: 'Подготовьте свежие продукты, промойте и нарежьте необходимые компоненты по рецепту.'
  },
  {
    title: 'Основное приготовление',
    text: 'Соблюдайте температурный режим и последовательность добавления ингредиентов для раскрытия вкуса.'
  },
  {
    title: 'Подача к столу',
    text: 'Украсьте готовое блюдо свежей зеленью или соусом и подавайте горячим.'
  }
]

const CARBONARA_DETAILS = {
  cuisine: 'Итальянская кухня',
  servings: '4 порции',
  authorSub: 'Мастер итальянской кухни • 45 рецептов',
  steps: [
    {
      title: 'Отвариваем пасту',
      text: 'Поставьте большую кастрюлю с водой на сильный огонь. Когда вода закипит, обильно посолите ее. Опустите спагетти и варите на 1 минуту меньше, чем указано на упаковке. Сохраните 1 половник крахмальной воды перед сливом.'
    },
    {
      title: 'Обжариваем бекон',
      text: 'Нарежьте сырокопченый бекон или гуанчиале тонкими брусочками. Разогрейте сухую сковороду на среднем огне и обжарьте бекон до румяной хрустящей корочки.'
    },
    {
      title: 'Готовим нежный соус',
      text: 'В глубокой миске взбейте вилкой 3 желтка и 1 целое яйцо. Добавьте мелко натертый сыр пармезан и свежемолотый черный перец.'
    },
    {
      title: 'Соединяем пасту с соусом',
      text: 'Переложите горячие спагетти в сковороду с беконом, добавьте пару ложек воды от пасты, снимите с огня и быстро вмешайте яично-сырную смесь.'
    }
  ],
  ingredients: [
    'Спагетти из твердых сортов - 400 г',
    'Бекон сырокопченый / панчетта - 150 г',
    'Яичные желтки - 3 шт.',
    'Целое куриное яйцо - 1 шт.',
    'Сыр Пармезан - 60 г',
    'Черный свежемолотый перец - 1 ч. л.',
    'Морская соль - по вкусу'
  ],
  nutrition: { kcal: 345, protein: '14 г', fat: '16 г', carbs: '38 г' }
}

export const useRecipesStore = defineStore('recipes', () => {
  const recipes = ref([])
  const currentRecipe = ref(null)
  const loading = ref(false)
  const likedIds = ref([])
  const bookmarkedIds = ref([1])
  const subscribedAuthors = ref(['Елена Соколова'])
  const isAddModalOpen = ref(false)
  const commentsByRecipe = ref({
    1: [
      {
        id: 1,
        author: 'Анна Кузнецова',
        time: '2 часа назад',
        text: 'Наконец-то нашла рецепт настоящей карбонары без тяжелых сливок! Получилось невероятно вкусно и шелковисто.'
      },
      {
        id: 2,
        author: 'Дмитрий Соловьёв',
        time: 'вчера',
        text: 'Рецепт огонь! Добавил немного пекорино романо напополам с пармезаном, пикантность потрясающая.'
      }
    ]
  })

  const bookmarkedRecipes = computed(() =>
    recipes.value.filter((recipe) => bookmarkedIds.value.includes(Number(recipe.id)))
  )

  async function loadRecipes() {
    loading.value = true
    try {
      const response = await recipesApi.getAll()
      recipes.value = response.data
    } finally {
      loading.value = false
    }
  }

  async function loadRecipeById(id) {
    loading.value = true
    try {
      const response = await recipesApi.getById(id)
      const base = response.data
      const extra =
        Number(base.id) === 1
          ? CARBONARA_DETAILS
          : {
              cuisine: 'Домашняя кухня',
              servings: '2 порции',
              authorSub: 'Автор кулинарного блога',
              steps: DEFAULT_STEPS,
              ingredients: [
                'Основные ингредиенты по вкусу',
                'Оливковое или сливочное масло - 2 ст. л.',
                'Соль и свежие специи - по вкусу'
              ],
              nutrition: { kcal: 240, protein: '10 г', fat: '12 г', carbs: '22 г' }
            }
      currentRecipe.value = { ...base, ...extra }
      return currentRecipe.value
    } finally {
      loading.value = false
    }
  }

  async function createRecipe(payload) {
    const response = await recipesApi.create(payload)
    recipes.value.unshift(response.data)
    return response.data
  }

  async function deleteRecipe(id) {
    await recipesApi.remove(id)
    recipes.value = recipes.value.filter((r) => Number(r.id) !== Number(id))
  }

  function isLiked(id) {
    return likedIds.value.includes(Number(id))
  }

  function toggleLike(id) {
    const numId = Number(id)
    const idx = likedIds.value.indexOf(numId)
    const target = recipes.value.find((r) => Number(r.id) === numId)
    if (idx >= 0) {
      likedIds.value.splice(idx, 1)
      if (target) target.likes = Math.max(0, (target.likes || 0) - 1)
      if (currentRecipe.value && Number(currentRecipe.value.id) === numId) {
        currentRecipe.value.likes = Math.max(0, (currentRecipe.value.likes || 0) - 1)
      }
    } else {
      likedIds.value.push(numId)
      if (target) target.likes = (target.likes || 0) + 1
      if (currentRecipe.value && Number(currentRecipe.value.id) === numId) {
        currentRecipe.value.likes = (currentRecipe.value.likes || 0) + 1
      }
    }
  }

  function isBookmarked(id) {
    return bookmarkedIds.value.includes(Number(id))
  }

  function toggleBookmark(id) {
    const numId = Number(id)
    const idx = bookmarkedIds.value.indexOf(numId)
    if (idx >= 0) {
      bookmarkedIds.value.splice(idx, 1)
    } else {
      bookmarkedIds.value.push(numId)
    }
  }

  function isSubscribed(author) {
    return subscribedAuthors.value.includes(author)
  }

  function toggleSubscribe(author) {
    if (!author) return
    const idx = subscribedAuthors.value.indexOf(author)
    if (idx >= 0) {
      subscribedAuthors.value.splice(idx, 1)
    } else {
      subscribedAuthors.value.push(author)
    }
  }

  function getComments(recipeId) {
    return commentsByRecipe.value[Number(recipeId)] || []
  }

  function addComment(recipeId, author, text) {
    const numId = Number(recipeId)
    if (!commentsByRecipe.value[numId]) {
      commentsByRecipe.value[numId] = []
    }
    commentsByRecipe.value[numId].unshift({
      id: Date.now(),
      author,
      time: 'только что',
      text
    })
  }

  function openAddModal() {
    isAddModalOpen.value = true
  }

  function closeAddModal() {
    isAddModalOpen.value = false
  }

  return {
    recipes,
    currentRecipe,
    loading,
    likedIds,
    bookmarkedIds,
    bookmarkedRecipes,
    subscribedAuthors,
    isAddModalOpen,
    loadRecipes,
    loadRecipeById,
    createRecipe,
    deleteRecipe,
    isLiked,
    toggleLike,
    isBookmarked,
    toggleBookmark,
    isSubscribed,
    toggleSubscribe,
    getComments,
    addComment,
    openAddModal,
    closeAddModal
  }
})
