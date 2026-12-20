const LANG_KEY = "portfolio_lang";
const SUPPORTED_LANGS = ["id", "en"];

/**
 * Resolve a dot-separated key path from a nested object.
 * @param {object} obj
 * @param {string} path
 * @returns {string | undefined}
 */
function resolvePath(obj, path) {
  return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

/**
 * Get the active language from localStorage or default to Indonesian.
 * @returns {"id" | "en"}
 */
export function getSavedLang() {
  const saved = localStorage.getItem(LANG_KEY);
  return SUPPORTED_LANGS.includes(saved) ? saved : "id";
}

/**
 * Persist the selected language.
 * @param {"id" | "en"} lang
 */
export function saveLang(lang) {
  localStorage.setItem(LANG_KEY, lang);
}

/**
 * Apply translations to all elements with [data-i18n] and [data-i18n-placeholder].
 * @param {object} translations
 * @param {"id" | "en"} lang
 */
export function applyTranslations(translations, lang) {
  const dict = translations[lang];
  if (!dict) return;

  document.documentElement.setAttribute("lang", lang);

  if (dict.meta?.title) {
    document.title = dict.meta.title;
  }

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && dict.meta?.description) {
    metaDesc.setAttribute("content", dict.meta.description);
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = resolvePath(dict, el.dataset.i18n);
    if (typeof value === "string") {
      el.textContent = value;
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const value = resolvePath(dict, el.dataset.i18nPlaceholder);
    if (typeof value === "string") {
      el.setAttribute("placeholder", value);
    }
  });

  const langLabel = document.getElementById("lang-label");
  if (langLabel) {
    langLabel.textContent = lang.toUpperCase();
  }

  const langBtn = document.getElementById("lang-toggle");
  if (langBtn && dict.controls?.langToggleLabel) {
    langBtn.setAttribute("aria-label", dict.controls.langToggleLabel);
    langBtn.setAttribute("title", dict.controls.langToggleLabel);
  }
}
