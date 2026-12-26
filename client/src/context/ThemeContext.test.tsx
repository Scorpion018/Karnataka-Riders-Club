import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThemeToggle } from '@/components/navigation/ThemeToggle';
import { THEME_STORAGE_KEY, ThemeProvider } from './ThemeContext';

const renderToggle = () =>
  render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  );

describe('theme switching', () => {
  it('defaults to dark mode', () => {
    renderToggle();
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByTestId('theme-toggle')).toHaveAccessibleName('Switch to light mode');
  });

  it('toggles between dark and light and remembers the choice', () => {
    renderToggle();
    const toggle = screen.getByTestId('theme-toggle');

    fireEvent.click(toggle);
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(toggle).toHaveAccessibleName('Switch to dark mode');

    fireEvent.click(toggle);
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('restores the saved theme on load', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    renderToggle();
    expect(document.documentElement).not.toHaveClass('dark');
  });
});
