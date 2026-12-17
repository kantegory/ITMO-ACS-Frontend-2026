// Если пользователь ещё не выбирал тему, берём настройку системы.
(() => {
  const key = 'stolik_theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

  function savedTheme() {
    try { return localStorage.getItem(key); }
    catch { return null; }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-bs-theme', theme);
    const button = document.getElementById('themeToggle');
    if (button) button.textContent = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
  }

  applyTheme(savedTheme() || (systemTheme.matches ? 'dark' : 'light'));

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(document.documentElement.getAttribute('data-bs-theme'));
    document.getElementById('themeToggle').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, next); } catch { /* В приватном режиме сохранение может быть отключено. */ }
      applyTheme(next);
    });
  });

  systemTheme.addEventListener('change', event => {
    if (!savedTheme()) applyTheme(event.matches ? 'dark' : 'light');
  });
})();
