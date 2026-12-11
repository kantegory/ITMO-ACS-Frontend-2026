import { onScopeDispose, ref, shallowRef, watch } from 'vue'

export function useAsyncData(load, source = () => undefined) {
  const data = shallowRef(null)
  const error = shallowRef(null)
  const loading = ref(false)
  let controller

  async function reload() {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller

    data.value = null
    error.value = null
    loading.value = true

    try {
      const result = await load(signal)
      if (!signal.aborted) data.value = result
    } catch (cause) {
      if (!signal.aborted) error.value = cause
    } finally {
      if (!signal.aborted) loading.value = false
    }
  }

  watch(source, reload, { immediate: true })
  onScopeDispose(() => controller?.abort())

  return { data, error, loading, reload }
}
