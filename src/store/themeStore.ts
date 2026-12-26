import { create } from "zustand";

const STORAGE_KEY = "tomstore-color-scheme";

interface ThemeStore {
  isDark: boolean;
  toggle: () => void;
  init: () => void;
}

function applyTheme(isDark: boolean) {
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  // Неоновая тёмная — вид по умолчанию; светлую включают в профиле.
  isDark: true,

  init: () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const isDark = stored !== "light";
    applyTheme(isDark);
    set({ isDark });
  },

  toggle: () => {
    const next = !get().isDark;
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    set({ isDark: next });
  },
}));
