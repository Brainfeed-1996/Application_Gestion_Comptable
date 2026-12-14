const THEME_STORAGE_KEY = "theme";
export type Theme = "light" | "dark";

function parseThemeValue(value: string | null): Theme | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (trimmed === "light" || trimmed === "dark") return trimmed;
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed === "light" || parsed === "dark") return parsed;
  } catch {
    // ignore invalid JSON
  }
  return null;
}

export function getTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  const parsed = parseThemeValue(stored);
  if (parsed) return parsed;
  return getSystemTheme();
}

export function setTheme(theme: Theme): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

export function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function toggleTheme(): Theme {
  const current = getTheme();
  const next = current === "light" ? "dark" : "light";
  setTheme(next);
  return next;
}
