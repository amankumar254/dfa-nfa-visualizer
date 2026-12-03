/**
 * Day/night toggle (plan section 5.2). The icon shows the CURRENT mode (sun in light, moon in
 * dark) and the accessible label says what a click will do.
 */
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme.js';
import IconButton from '../common/IconButton.jsx';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <IconButton
      icon={isDark ? Moon : Sun}
      label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggleTheme}
    />
  );
}
