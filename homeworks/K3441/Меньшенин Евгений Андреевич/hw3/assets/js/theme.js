(() => {
  const key = 'lozhka-theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';
  try { const stored = localStorage.getItem(key); if (['light', 'dark'].includes(stored)) preference = stored; } catch { /* The system setting still works when storage is unavailable. */ }
  const apply = () => {
    const theme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    document.documentElement.setAttribute('data-bs-theme', theme);
    document.documentElement.style.colorScheme = theme;
  };
  apply();
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    const select = document.querySelector('#color-theme');
    select.value = preference;
    select.addEventListener('change', () => {
      preference = select.value;
      try { if (preference === 'system') localStorage.removeItem(key); else localStorage.setItem(key, preference); } catch { /* The choice applies in this page even without persistent storage. */ }
      apply();
      document.querySelector('#announcements').textContent = `Цветовая тема: ${select.selectedOptions[0].textContent}`;
    });
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) {
        preference = ['light', 'dark'].includes(event.newValue) ? event.newValue : 'system';
        select.value = preference; apply();
      }
    });
  });
})();
