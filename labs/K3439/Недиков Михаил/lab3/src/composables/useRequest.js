import { onScopeDispose, ref, shallowRef } from 'vue';

export function useRequest(request) {
  const data = shallowRef(null);
  const pending = ref(false);
  const error = shallowRef(null);
  let controller;

  async function load() {
    controller?.abort();
    const current = new AbortController();
    controller = current;
    error.value = null;
    pending.value = true;

    try {
      const result = await request(current.signal);
      if (!current.signal.aborted) data.value = result;
    } catch (failure) {
      if (!current.signal.aborted) error.value = failure;
    } finally {
      if (!current.signal.aborted) pending.value = false;
    }
  }

  onScopeDispose(() => controller?.abort());

  return { data, pending, error, load };
}
