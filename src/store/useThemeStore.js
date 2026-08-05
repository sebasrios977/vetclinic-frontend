import { create } from 'zustand';
import { applyTheme, getInitialTheme, THEME_STORAGE_KEY } from '../utils/theme';

const initialTheme = getInitialTheme();
applyTheme(initialTheme);

/** Preferencia visual persistente de la aplicación. */
export const useThemeStore = create((set, get) => ({
  theme: initialTheme,
  setTheme: (theme) => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    applyTheme(theme);
    set({ theme });
  },
  toggleTheme: () => get().setTheme(get().theme === 'dark' ? 'light' : 'dark'),
}));
