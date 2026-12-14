import { computed, ref } from 'vue'
import { jobhubApi } from '@/api/jobhub'

export function useVacancies() {
  const vacancies = ref([])
  const loading = ref(false)
  const error = ref('')
  const filters = ref({ keyword: '', industry: '', minSalary: '', experience: [], remote: false, company: '' })

  const filteredVacancies = computed(() => vacancies.value.filter((vacancy) => {
    const query = filters.value.keyword.toLowerCase()
    const matchesQuery = !query || vacancy.title.toLowerCase().includes(query) || vacancy.companyName.toLowerCase().includes(query)
    const matchesIndustry = !filters.value.industry || vacancy.industry === filters.value.industry
    const matchesSalary = !filters.value.minSalary || Number(vacancy.salaryFrom || 0) >= Number(filters.value.minSalary)
    const matchesRemote = !filters.value.remote || vacancy.workFormat === 'remote'
    const matchesExperience = !filters.value.experience.length || filters.value.experience.includes(vacancy.experience)
    const matchesCompany = !filters.value.company || Number(vacancy.companyId) === Number(filters.value.company)
    return matchesQuery && matchesIndustry && matchesSalary && matchesRemote && matchesExperience && matchesCompany
  }))

  async function loadVacancies() {
    loading.value = true
    error.value = ''
    try {
      vacancies.value = (await jobhubApi.getVacancies()).data
    } catch (err) {
      error.value = 'Не удалось загрузить вакансии. Проверьте, что API запущен.'
    } finally {
      loading.value = false
    }
  }

  return { vacancies, filteredVacancies, filters, loading, error, loadVacancies }
}
