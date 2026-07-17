export type Theme = 'clair' | 'sombre' | 'systeme';

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (theme === 'sombre' || (theme === 'systeme' && prefersDark)) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  localStorage.setItem('hypertrack-theme', theme);
}

export function initTheme(): void {
  const stored = localStorage.getItem('hypertrack-theme') as Theme | null;
  applyTheme(stored ?? 'systeme');
}
