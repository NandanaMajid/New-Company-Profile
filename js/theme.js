const THEME_KEY = "portfolio_theme";

/**
 * Resolve the initial theme from localStorage or system preference.
 * @returns {"light" | "dark"}
 */
export function getCurrentTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") {
    return saved;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * Apply theme to the root element and persist preference.
 * @param {"light" | "dark"} theme
 * @param {object} [controlsCopy]
 */
export function applyTheme(theme, controlsCopy = {}) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);

  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    const label =
      theme === "dark"
        ? controlsCopy.themeToLight || "Switch to light theme"
        : controlsCopy.themeToDark || "Switch to dark theme";
    toggleBtn.setAttribute("aria-label", label);
    toggleBtn.setAttribute("title", label);
  }
}

/**
 * Initialize theme toggle button listener.
 * @param {() => object} getControlsCopy
 */
export function initTheme(getControlsCopy) {
  applyTheme(getCurrentTheme(), getControlsCopy());

  const toggleBtn = document.getElementById("theme-toggle");
  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
    applyTheme(nextTheme, getControlsCopy());
  });
}
