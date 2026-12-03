import { useEffect, useState } from 'react';

export type ThemeMode = 'system' | 'light' | 'dark';

function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  return 'system';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined') return false;
  return matchMedia('(prefers-color-scheme: dark)').matches;
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme);
  const [prefersDark, setPrefersDark] = useState<boolean>(getSystemPrefersDark);

  useEffect(() => {
    const mql = matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        resolvedTheme === 'dark' ? '#111411' : '#f3f0e9'
      );
    }
    try {
      if (theme === 'system') {
        localStorage.removeItem('theme');
      } else {
        localStorage.setItem('theme', theme);
      }
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme, resolvedTheme]);

  const cycleTheme = () => {
    setTheme((current) => {
      const firstManual = prefersDark ? 'light' : 'dark';
      const secondManual = prefersDark ? 'dark' : 'light';
      if (current === 'system') return firstManual;
      if (current === firstManual) return secondManual;
      return 'system';
    });
  };

  return [theme, cycleTheme, resolvedTheme] as const;
}

export function useReveal(key: string) {
  useEffect(() => {
    const els = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]')
    );
    if (els.length === 0) return;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('revealed'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('revealed');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('revealed');
      } else {
        el.classList.add('reveal');
        io.observe(el);
      }
    });

    return () => io.disconnect();
  }, [key]);
}
