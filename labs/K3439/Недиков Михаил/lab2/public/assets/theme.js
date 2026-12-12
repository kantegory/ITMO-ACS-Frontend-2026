(() => {
  const storageKey = 'za-stolom:theme';
  const root = document.documentElement;
  let theme = 'light';

  try {
    if (localStorage.getItem(storageKey) === 'dark') theme = 'dark';
  } catch {
    // The light theme is available when storage is disabled.
  }

  root.dataset.theme = theme;

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme-toggle]');
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    button.hidden = false;

    button.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      button.setAttribute('aria-pressed', String(theme === 'dark'));

      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // The current page still uses the selected theme.
      }
    });
  });
})();
