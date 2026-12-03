/**
 * Theme state, persistence and the document theme class (plan section 5.2).
 *
 * index.html applies the saved theme before first paint to avoid a flash. This provider keeps
 * React state in sync with it and writes changes back to LocalStorage.
 */
import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { ThemeContext } from '../../hooks/useTheme.js';
import { STORAGE_KEYS } from '../../utils/constants.js';

function readInitialTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore: storage may be blocked.
  }
  // First visit: respect the operating system preference.
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme);

  // Layout effect: the theme class must be on <html> before any child effect (such as the
  // graph) reads the CSS color tokens.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore: the theme still applies for this session.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
