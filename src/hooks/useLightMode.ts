import { useCallback, useEffect, useState } from 'react';

export type LightMode = 'day' | 'lamp';

const STORAGE_KEY = 'sneaker-archive:light';
const THEME_COLOR = { day: '#F5F3EF', lamp: '#1B1916' } as const;

function initial(): LightMode {
  return document.documentElement.dataset.light === 'lamp' ? 'lamp' : 'day';
}

/** Daylight or lamp light for the whole page. The choice is remembered in this browser only. */
export function useLightMode() {
  const [mode, setMode] = useState<LightMode>(initial);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'lamp') root.dataset.light = 'lamp';
    else delete root.dataset.light;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[mode]);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // storage can be unavailable (private mode); the choice just won't be remembered
    }
  }, [mode]);

  const toggle = useCallback(() => setMode((m) => (m === 'day' ? 'lamp' : 'day')), []);
  return { mode, toggle };
}
