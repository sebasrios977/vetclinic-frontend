export const THEME_STORAGE_KEY = 'vetclinic-theme';

/** Obtiene la preferencia guardada o, en la primera visita, la del sistema. */
export function getInitialTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Actualiza el tema aplicado al documento y la preferencia nativa de controles. */
export function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
}
