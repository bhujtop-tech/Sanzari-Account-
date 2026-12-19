// App theme (look only). Saved per device in localStorage, never in Firebase,
// so changing it can never touch any booking, payment or wallet data.
export type AppTheme = 'classic' | 'a' | 'b' | 'c' | 'd';

export const THEME_KEY = 'sz_theme';
export const THEMES: AppTheme[] = ['classic', 'a', 'b', 'c', 'd'];

export const getSavedTheme = (): AppTheme => {
  try {
    const t = localStorage.getItem(THEME_KEY) as AppTheme | null;
    return t && THEMES.includes(t) ? t : 'classic';
  } catch {
    return 'classic';
  }
};

export const applyTheme = (t: AppTheme) => {
  const el = document.documentElement;
  if (t === 'classic') el.removeAttribute('data-theme');
  else el.setAttribute('data-theme', t);
};

export const saveTheme = (t: AppTheme) => {
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* private mode: theme still applies for this visit */
  }
  applyTheme(t);
};
