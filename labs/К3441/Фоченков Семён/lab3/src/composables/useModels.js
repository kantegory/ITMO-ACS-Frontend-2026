import {ref, computed, watch} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {request} from '../../../shared/client.js'

export function useModels() {
  const route = useRoute(), router = useRouter()
  const models = ref([]), loading = ref(false), error = ref('')
  const q = ref(''), kind = ref('')
  const types = ['Текст','Изображения','Аудио']
  const rows = computed(()=>models.value.filter(m =>
    m.name.toLowerCase().includes(String(route.query.q || '').trim().toLowerCase())))
  function apply() {
    router.push({path:'/',query:{q:q.value.trim()||undefined,kind:kind.value||undefined}})
  }
  let sequence = 0
  async function reload() {
    const ticket = ++sequence
    q.value = String(route.query.q || '')
    kind.value = types.includes(route.query.kind) ? route.query.kind : ''
    loading.value = true
    error.value = ''
    try {
      const data = await request('models' + (kind.value ? '?kind='+encodeURIComponent(kind.value) : ''))
      if (ticket === sequence) models.value = data
    } catch(e) {
      if (ticket === sequence) { error.value = e.message; models.value = [] }
    } finally {
      if (ticket === sequence) loading.value = false
    }
  }
  watch(()=>route.fullPath,reload,{immediate:true})
  return {q,kind,types,rows,apply,loading,error,reload}
}
