// ДЗ3: меняем атрибут корневого элемента, значения цветов выбирает CSS.
const preferredTheme = () => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
let savedTheme;
try { savedTheme = localStorage.getItem('prigotovili-theme'); } catch {}
document.documentElement.dataset.theme = ['light','dark'].includes(savedTheme) ? savedTheme : preferredTheme();
document.addEventListener('DOMContentLoaded', () => {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'theme-toggle';
  const updateLabel = () => {button.textContent = document.documentElement.dataset.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';};
  updateLabel();
  button.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('prigotovili-theme', theme); } catch {}
    updateLabel();
  });
  document.querySelector('.sidebar').append(button);
});
