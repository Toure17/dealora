'use client';
import { useEffect, useState } from 'react';
import { Icon } from '../ui';

type Theme = 'light' | 'dark';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const stored = document.documentElement.dataset.theme;
    if (stored === 'light' || stored === 'dark') {
      setTheme(stored);
    } else {
      setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    }
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('dealora-theme', next);
    } catch {}
    setTheme(next);
  }

  const label = theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre';
  return (
    <button className="iconbtn theme-btn" type="button" onClick={toggle} aria-label={label} title={label} suppressHydrationWarning>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  );
}
