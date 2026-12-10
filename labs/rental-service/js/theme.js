(() => {
    const storageKey = 'rentalTheme';
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
    const supportedThemes = ['system', 'light', 'dark'];
    let preference = 'system';
    let selector;

    try {
        const saved = localStorage.getItem(storageKey);
        if (supportedThemes.includes(saved)) preference = saved;
    } catch {
    }

    function applyTheme() {
        const resolved = preference === 'system'
            ? (systemTheme.matches ? 'dark' : 'light')
            : preference;
        document.documentElement.setAttribute('data-bs-theme', resolved);
        if (selector) selector.value = preference;
    }

    applyTheme();
    systemTheme.addEventListener('change', () => {
        if (preference === 'system') applyTheme();
    });

    window.addEventListener('storage', event => {
        if (event.key === storageKey || event.key === null) {
            preference = supportedThemes.includes(event.newValue) ? event.newValue : 'system';
            applyTheme();
        }
    });

    document.addEventListener('DOMContentLoaded', () => {
        selector = document.getElementById('theme-choice');
        if (!selector) return;
        selector.value = preference;
        selector.addEventListener('change', () => {
            preference = selector.value;
            applyTheme();
            try {
                localStorage.setItem(storageKey, preference);
            } catch {
            }
        });
    });
})();
