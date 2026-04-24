document.addEventListener("DOMContentLoaded", () => {
  const themeKey = "theme";
  const themeToggle = document.getElementById("theme-toggle");
  const mobileThemeToggle = document.getElementById("mobile-theme-toggle");
  const themeSunIcon = document.getElementById("theme-sun-icon");
  const themeMoonIcon = document.getElementById("theme-moon-icon");
  const mobileThemeSunIcon = document.getElementById("mobile-theme-sun-icon");
  const mobileThemeMoonIcon = document.getElementById("mobile-theme-moon-icon");
  const mobileMenuButton = document.getElementById("mobile-menu-button");
  const mobileMenuClose = document.getElementById("mobile-menu-close");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileMenuOverlay = document.getElementById("mobile-menu-overlay");
  const mobileSearchBtn = document.getElementById("mobile-search-btn");
  const mobileSearch = document.getElementById("mobile-search");
  const searchInput = document.getElementById("search-input");
  const mobileSearchInput = document.getElementById("mobile-search-input");
  const searchBtn = document.getElementById("search-btn");

  function setThemeIcons(isDark) {
    if (themeSunIcon) themeSunIcon.classList.toggle("hidden", !isDark);
    if (themeMoonIcon) themeMoonIcon.classList.toggle("hidden", isDark);
    if (mobileThemeSunIcon)
      mobileThemeSunIcon.classList.toggle("hidden", !isDark);
    if (mobileThemeMoonIcon)
      mobileThemeMoonIcon.classList.toggle("hidden", isDark);
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem(themeKey, theme);
    setThemeIcons(isDark);
  }

  function getInitialTheme() {
    const savedTheme = localStorage.getItem(themeKey);
    if (savedTheme === "dark" || savedTheme === "light") {
      return savedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  applyTheme(getInitialTheme());

  function toggleTheme() {
    const nextTheme = document.documentElement.classList.contains("dark")
      ? "light"
      : "dark";
    applyTheme(nextTheme);
  }

  themeToggle?.addEventListener("click", toggleTheme);
  mobileThemeToggle?.addEventListener("click", toggleTheme);

  mobileMenuButton?.addEventListener("click", () => {
    mobileMenu?.classList.remove("translate-x-full");
  });

  mobileMenuClose?.addEventListener("click", () => {
    mobileMenu?.classList.add("translate-x-full");
  });

  mobileMenuOverlay?.addEventListener("click", () => {
    mobileMenu?.classList.add("translate-x-full");
  });

  mobileSearchBtn?.addEventListener("click", () => {
    mobileSearch?.classList.toggle("hidden");
  });

  function performSearch(query) {
    if (query.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(query)}`;
    }
  }

  searchBtn?.addEventListener("click", () => {
    performSearch(searchInput?.value || "");
  });

  searchInput?.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
      performSearch(searchInput.value);
    }
  });

  mobileSearchInput?.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
      performSearch(mobileSearchInput.value);
      mobileSearch?.classList.add("hidden");
    }
  });
});
