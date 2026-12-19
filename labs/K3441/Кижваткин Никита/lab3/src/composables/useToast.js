import { ref } from 'vue';

const toasts = ref([]);
let nextId = 1;

/** Всплывающие уведомления; список общий, выводит его компонент ToastHost. */
export function useToast() {
  function show(message, type = 'success', timeout = 3500) {
    const id = nextId++;
    toasts.value.push({ id, message, type });
    setTimeout(() => dismiss(id), timeout);
  }

  function dismiss(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  return { toasts, show, dismiss };
}
