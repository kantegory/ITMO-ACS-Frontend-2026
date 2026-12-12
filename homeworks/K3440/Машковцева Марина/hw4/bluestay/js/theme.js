const themeStorageKey = 'bluestay-theme';
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

function getTheme() {
    const savedTheme = localStorage.getItem(themeStorageKey);

    if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
    }

    return systemTheme.matches ? 'dark' : 'light';
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.bsTheme = theme;

    const button = document.getElementById('theme-toggle');

    if (button) {
        const isDark = theme === 'dark';

        const label = button.querySelector('.theme-label');
        const icon = button.querySelector('use');

        label.textContent = isDark
            ? 'Светлая тема'
            : 'Тёмная тема';

        icon.setAttribute(
            'href',
            isDark
                ? 'images/icons.svg#icon-sun'
                : 'images/icons.svg#icon-moon'
        );
    }
}

applyTheme(getTheme());

document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getTheme());

    const button = document.getElementById('theme-toggle');

    if (button) {
        button.addEventListener('click', () => {
            const currentTheme = document.documentElement.dataset.theme;
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

            localStorage.setItem(themeStorageKey, nextTheme);
            applyTheme(nextTheme);
        });
    }
});

systemTheme.addEventListener('change', () => {
    if (!localStorage.getItem(themeStorageKey)) {
        applyTheme(getTheme());
    }
});
