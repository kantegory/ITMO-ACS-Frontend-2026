const defaultTheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
const savedTheme = localStorage.getItem('stolik-theme');
document.documentElement.dataset.bsTheme = savedTheme || defaultTheme;

document.addEventListener('DOMContentLoaded', function () {
  const button = document.querySelector('#theme-button');
  button.setAttribute('aria-pressed', document.documentElement.dataset.bsTheme === 'dark');

  button.addEventListener('click', function () {
    const theme = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.bsTheme = theme;
    localStorage.setItem('stolik-theme', theme);
    button.setAttribute('aria-pressed', theme === 'dark');
  });
});
