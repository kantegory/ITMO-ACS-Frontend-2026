/*
 * Переключатель темы Careerly.
 *
 * Темы задаются CSS-переменными в styles.css (атрибут data-theme на <html>).
 * Выбор пользователя хранится в localStorage, а при первом визите тема
 * берётся из системной настройки prefers-color-scheme.
 */
(() => {
  const STORAGE_KEY = "careerly-theme";
  const THEMES = ["light", "dark", "high-contrast"];
  const THEME_META = {
    light: {
      label: "Светлая тема",
      icon: "i-sun",
      description: "Светлая",
    },
    dark: {
      label: "Тёмная тема",
      icon: "i-moon",
      description: "Тёмная",
    },
    "high-contrast": {
      label: "Тема высокого контраста",
      icon: "i-contrast",
      description: "Высокий контраст",
    },
  };

  function themeIcon(id) {
    return `<svg class="icon" aria-hidden="true"><use href="#${id}"></use></svg>`;
  }

  const root = document.documentElement;
  const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");

  function readSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return THEMES.includes(saved) ? saved : null;
    } catch {
      return null;
    }
  }

  function systemTheme() {
    return darkScheme.matches ? "dark" : "light";
  }

  function currentTheme() {
    const active = root.dataset.theme;
    return THEMES.includes(active) ? active : systemTheme();
  }

  function applyTheme(theme, { persist = false } = {}) {
    const next = THEMES.includes(theme) ? theme : systemTheme();
    root.dataset.theme = next;

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* приватный режим — тема просто не сохранится */
      }
    }

    syncSwitchers(next);
  }

  function buildSwitcher({ compact = false, showAuto = false } = {}) {
    const wrapper = document.createElement("div");
    wrapper.className = `theme-switcher${compact ? " theme-switcher--compact" : ""}`;
    wrapper.setAttribute("role", "group");
    wrapper.setAttribute("aria-label", "Тема оформления");

    if (showAuto) {
      const autoButton = document.createElement("button");
      autoButton.type = "button";
      autoButton.className = "theme-switcher__btn theme-switcher__btn--auto";
      autoButton.dataset.themeAction = "auto";
      autoButton.title = "Как в системе";
      autoButton.setAttribute("aria-label", "Тема как в системе");
      autoButton.innerHTML = themeIcon("i-display");
      autoButton.addEventListener("click", () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        applyTheme(systemTheme());
        announceTheme(systemTheme());
      });
      wrapper.append(autoButton);
    }

    THEMES.forEach((theme) => {
      const meta = THEME_META[theme];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "theme-switcher__btn";
      button.dataset.themeAction = theme;
      button.title = meta.label;
      button.setAttribute("aria-label", meta.label);
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = themeIcon(meta.icon);
      button.addEventListener("click", () => {
        applyTheme(theme, { persist: true });
        announceTheme(theme);
      });
      wrapper.append(button);
    });

    return wrapper;
  }

  // Применяем тему как можно раньше, чтобы не было мигания.
  // Приоритет: выбор пользователя → системная тема → светлая (по умолчанию).
  applyTheme(readSavedTheme() || systemTheme());

  function syncSwitchers(theme) {
    const saved = readSavedTheme();
    document.querySelectorAll(".theme-switcher__btn").forEach((button) => {
      const action = button.dataset.themeAction;
      const pressed = action === "auto" ? !saved : action === theme && !!saved;
      button.setAttribute("aria-pressed", String(pressed));
    });
  }

  function announceTheme(theme) {
    const status = document.querySelector("[data-theme-status]");
    if (status) {
      status.textContent = `Выбрана ${THEME_META[theme].description.toLowerCase()} тема.`;
    }
  }

  function mountSwitchers() {
    // Полный переключатель в шапке главной страницы.
    document.querySelectorAll("[data-theme-switcher]").forEach((slot) => {
      slot.replaceWith(buildSwitcher({ showAuto: true }));
    });

    // Компактный переключатель на остальных страницах.
    document.querySelectorAll("[data-theme-switcher-compact]").forEach((slot) => {
      slot.replaceWith(buildSwitcher({ compact: true }));
    });
  }

  if (darkScheme.addEventListener) {
    darkScheme.addEventListener("change", () => {
      if (!readSavedTheme()) {
        applyTheme(systemTheme());
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountSwitchers();
    syncSwitchers(currentTheme());
  });
})();
