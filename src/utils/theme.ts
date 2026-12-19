import { useEffect, useState } from 'react';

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
  try {
    window.dispatchEvent(new CustomEvent('sz-theme', { detail: t }));
  } catch {
    /* old browsers: page reload will pick it up */
  }
};


// React hook: current theme, re-renders when Settings changes it.
export const useAppTheme = (): AppTheme => {
  const [t, setT] = useState<AppTheme>(getSavedTheme());
  useEffect(() => {
    const on = () => setT(getSavedTheme());
    window.addEventListener('sz-theme', on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener('sz-theme', on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return t;
};
