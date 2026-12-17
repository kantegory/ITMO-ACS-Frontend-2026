import { ref } from "vue";

export function useTask() {
  const loading = ref(false);
  const error = ref("");
  const success = ref("");
  async function run(action, message = "") {
    if (loading.value) return;
    loading.value = true;
    error.value = "";
    success.value = "";
    try {
      await action();
      success.value = message;
    } catch (exception) {
      error.value = exception.message;
    } finally {
      loading.value = false;
    }
  }
  return { loading, error, success, run };
}
