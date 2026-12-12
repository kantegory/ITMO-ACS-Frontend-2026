(function () {
  // Read saved theme from localStorage; default is "system"
  const saved = localStorage.getItem("carpetshop_theme") || "system";
  // Resolve system preference when theme is "system"
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  // Pick the actual theme to apply
  const theme = saved === "system" ? (prefersDark ? "dark" : "light") : saved;
  // Set data-theme on <html> so CSS variables switch immediately
  document.documentElement.setAttribute("data-theme", theme);
  // Remember the raw choice (system/light/dark) for the toggle button
  document.documentElement.setAttribute("data-theme-choice", saved);
})();
