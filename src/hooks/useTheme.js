import { createContext, useContext } from 'react';

/** Shape: { theme: 'light' | 'dark', toggleTheme: () => void } */
export const ThemeContext = createContext({ theme: 'light', toggleTheme: () => {} });

export function useTheme() {
  return useContext(ThemeContext);
}
