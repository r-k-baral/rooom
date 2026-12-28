import { useSyncExternalStore } from 'react';

import {
  DEFAULT_THEME,
  isThemeId,
  THEME_STORAGE_KEY,
  ThemeId,
} from '@/constants/themes';

const listeners = new Set<() => void>();

// The <html> element holds the theme. A script in the layout sets it first.
const getTheme = (): ThemeId => {
  const { theme } = document.documentElement.dataset;
  return isThemeId(theme) ? theme : DEFAULT_THEME;
};

const showTheme = (theme: ThemeId) => {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((listener) => listener());
};

const setTheme = (theme: ThemeId) => {
  showTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The theme still changes, but the choice is not remembered
  }
};

// Another tab changed the theme
const onStorage = ({ key, newValue }: StorageEvent) => {
  if (key === THEME_STORAGE_KEY) {
    showTheme(isThemeId(newValue) ? newValue : DEFAULT_THEME);
  }
};

const subscribe = (listener: () => void) => {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
};

export const useTheme = () => {
  const theme = useSyncExternalStore(subscribe, getTheme, () => DEFAULT_THEME);
  return { theme, setTheme };
};
