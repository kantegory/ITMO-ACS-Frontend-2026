import { ref, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { api } from '../api.js';

// Один и тот же цикл запроса нужен каталогу, профилю и формам.
export function useRequest() {
  const loading = ref(false);
  const error = ref('');
  const errorElement = ref(null);
  const router = useRouter();
  const route = useRoute();

  async function run(action) {
    if (loading.value) return false;
    if (error.value) document.querySelector('#main')?.focus();
    loading.value = true;
    error.value = '';
    try {
      await action();
      return true;
    } catch (cause) {
      error.value = cause.message;
      if (cause.status === 401 && !api.getSession() && !route.meta.public) {
        router.replace({ path: '/login', query: { returnTo: route.fullPath } });
      }
      await nextTick();
      errorElement.value?.focus();
      return false;
    } finally {
      loading.value = false;
    }
  }
  return { loading, error, errorElement, run };
}
