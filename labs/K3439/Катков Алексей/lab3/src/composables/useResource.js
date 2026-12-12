import { onScopeDispose, ref, shallowRef, watch } from 'vue'

export function useResource(loader, sources = []) {
  const data = shallowRef(null)
  const error = shallowRef(null)
  const loading = ref(false)
  let controller

  async function reload() {
    controller?.abort()
    const request = new AbortController()
    controller = request
    loading.value = true
    error.value = null
    try {
      const result = await loader(request.signal)
      if (!request.signal.aborted) data.value = result
    } catch (cause) {
      if (!request.signal.aborted) error.value = cause
    } finally {
      if (!request.signal.aborted) loading.value = false
    }
  }

  watch(sources, () => {
    data.value = null
    void reload()
  }, { immediate: true })
  onScopeDispose(() => controller?.abort())

  return { data, error, loading, reload }
}
