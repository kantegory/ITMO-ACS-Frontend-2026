import { computed, ref, watchEffect } from 'vue';

const THEME_KEY = 'tb_theme';
const media = matchMedia('(prefers-color-scheme: dark)');

// Общее состояние на всё приложение: выбор пользователя или настройка ОС.
const saved = ref(localStorage.getItem(THEME_KEY));
const systemDark = ref(media.matches);
media.addEventListener('change', (e) => { systemDark.value = e.matches; });

const theme = computed(() => saved.value ?? (systemDark.value ? 'dark' : 'light'));

watchEffect(() => {
  document.documentElement.dataset.theme = theme.value;
  document.documentElement.dataset.bsTheme = theme.value;
});

/** Светлая и тёмная тема на CSS-переменных с сохранением выбора. */
export function useTheme() {
  function toggle() {
    saved.value = theme.value === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, saved.value);
  }
  return { theme, toggle };
}
