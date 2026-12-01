import { useEffect, useState } from 'react';

export const THEMES = [
  { id: 'light', label: 'Light', swatch: ['#faf7f2', '#1f2a44'] },
  { id: 'dark', label: 'Dark', swatch: ['#161616', '#9db4ff'] },
  { id: 'pink', label: 'Pink', swatch: ['#fff2f6', '#d6336c'] },
  { id: 'green', label: 'Green', swatch: ['#f1f7ef', '#2f6b45'] },
];

const KEY = 'scholarboard-theme';
const EVENT = 'scholarboard-theme-change';

function current() {
  return document.documentElement.dataset.theme || 'light';
}

// Every picker on the page shares one theme, so changing it in the sidebar
// also updates the picker on the Profile page.
export function useTheme() {
  const [theme, setLocal] = useState(current);

  useEffect(() => {
    const sync = () => setLocal(current());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  const setTheme = (id) => {
    document.documentElement.dataset.theme = id;
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* storage unavailable */
    }
    window.dispatchEvent(new Event(EVENT));
  };

  return [theme, setTheme];
}
