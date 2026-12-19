import { ref, shallowRef } from 'vue';

/**
 * Обёртка над асинхронной функцией: хранит данные, флаг загрузки и ошибку.
 * Ответы на устаревшие вызовы игнорируются, чтобы быстрые смены фильтров не перетирали результат.
 */
export function useAsync(fn, initial = null) {
  const data = shallowRef(initial);
  const loading = ref(false);
  const error = ref(null);
  let callId = 0;

  async function run(...args) {
    const current = ++callId;
    loading.value = true;
    error.value = null;
    try {
      const result = await fn(...args);
      if (current === callId) data.value = result;
      return result;
    } catch (e) {
      if (current === callId) error.value = e.message;
      return undefined;
    } finally {
      if (current === callId) loading.value = false;
    }
  }

  return { data, loading, error, run };
}
