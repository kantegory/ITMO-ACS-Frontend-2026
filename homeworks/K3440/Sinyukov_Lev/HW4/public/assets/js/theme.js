(() => {
  const key = 'reserva.hw4.theme';
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  let savedTheme;

  try {
    savedTheme = localStorage.getItem(key);
  } catch {
    savedTheme = null;
  }

  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.dataset.theme = savedTheme;
  }

  const currentTheme = () => root.dataset.theme || (systemTheme.matches ? 'dark' : 'light');
  const syncButton = () => {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    const dark = currentTheme() === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    button.querySelector('.theme-toggle-icon use').setAttribute('href', `assets/images/icons.svg#icon-${dark ? 'sun' : 'moon'}`);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    syncButton();
    button.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem(key, next); } catch { /* The theme still works for this page. */ }
      syncButton();
    });
    systemTheme.addEventListener('change', syncButton);
  });
})();
