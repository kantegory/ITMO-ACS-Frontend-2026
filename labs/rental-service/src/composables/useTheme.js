import {ref, watch} from 'vue';

const storageKey = 'rentalTheme';
const supportedThemes = ['system', 'light', 'dark'];
const saved = (() => {
    try {
        return localStorage.getItem(storageKey);
    } catch {
        return null;
    }
})();
export const themePreference = ref(supportedThemes.includes(saved) ? saved : 'system');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme() {
    const resolved = themePreference.value === 'system'
        ? (systemTheme.matches ? 'dark' : 'light')
        : themePreference.value;
    document.documentElement.setAttribute('data-bs-theme', resolved);
}

watch(themePreference, value => {
    applyTheme();
    try {
        localStorage.setItem(storageKey, value);
    } catch { /* Storage can be disabled. */
    }
}, {immediate: true});

systemTheme.addEventListener('change', () => {
    if (themePreference.value === 'system') applyTheme();
});

window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
        themePreference.value = supportedThemes.includes(event.newValue) ? event.newValue : 'system';
    }
});
