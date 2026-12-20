import { initTheme, applyTheme, getCurrentTheme } from "./theme.js";
import { getSavedLang, saveLang, applyTranslations } from "./i18n.js";
import { renderPortfolio } from "./render.js";
import { initContactForm } from "./contact.js";

/**
 * Initialize mobile navigation drawer behavior.
 * @param {() => object} getControlsCopy
 */
function initMobileMenu(getControlsCopy) {
  const menuBtn = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-nav");
  if (!menuBtn || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", getControlsCopy().menuOpen || "Open menu");
  };

  menuBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    const controls = getControlsCopy();
    menuBtn.setAttribute(
      "aria-label",
      isOpen ? controls.menuClose || "Close menu" : controls.menuOpen || "Open menu",
    );
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  const brandLink = document.querySelector(".brand");
  brandLink?.addEventListener("click", (event) => {
    event.preventDefault();
    closeMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeMenu();
      menuBtn.focus();
    }
  });
}

/**
 * Fetch local JSON data with explicit error reporting.
 * @param {string} url
 * @returns {Promise<object>}
 */
async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load ${url}: ${response.status}`);
  }
  return response.json();
}

/**
 * Bootstrap application state, data, and interactive listeners.
 */
async function bootstrap() {
  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  let currentLang = getSavedLang();
  let translations = {};
  let portfolioData = null;

  try {
    [translations, portfolioData] = await Promise.all([
      loadJson("data/i18n.json"),
      loadJson("data/portfolio.json"),
    ]);
  } catch (error) {
    console.error("Error loading portfolio data:", error);
    return;
  }

  const getActiveDict = () => translations[currentLang] || translations.id;

  const updateLanguage = (lang) => {
    currentLang = lang;
    saveLang(lang);
    applyTranslations(translations, lang);
    applyTheme(getCurrentTheme(), getActiveDict().controls);
    renderPortfolio(portfolioData, getActiveDict(), lang);
  };

  initTheme(() => getActiveDict().controls);
  initMobileMenu(() => getActiveDict().controls);
  initContactForm(() => getActiveDict().contact);
  updateLanguage(currentLang);

  const langBtn = document.getElementById("lang-toggle");
  langBtn?.addEventListener("click", () => {
    updateLanguage(currentLang === "id" ? "en" : "id");
  });
}

document.addEventListener("DOMContentLoaded", bootstrap);
