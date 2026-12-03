import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ThemeProvider from '../../src/app/providers/ThemeProvider.jsx';
import ThemeToggle from '../../src/components/theme/ThemeToggle.jsx';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
});

const setup = () =>
  render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>
  );

describe('ThemeToggle', () => {
  it('starts in light mode and offers to switch to dark', () => {
    setup();
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('switches the whole document to dark and persists the choice', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('automata-lab:theme:v1')).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
  });

  it('restores a saved dark preference on load', () => {
    localStorage.setItem('automata-lab:theme:v1', 'dark');
    setup();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('ignores a corrupt saved value', () => {
    localStorage.setItem('automata-lab:theme:v1', 'purple');
    setup();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
