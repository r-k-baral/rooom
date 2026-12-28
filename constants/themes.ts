// The colours of each theme are in app/themes.css
export const THEMES = [
  { id: 'pearl', name: 'Pearl' },
  { id: 'glass', name: 'Night glass' },
  { id: 'titanium', name: 'Titanium' },
  { id: 'chrome', name: 'Chrome blue' },
  { id: 'ceramic', name: 'Signal orange' },
  { id: 'forest', name: 'Forest and oak' },
  { id: 'midnight', name: 'Midnight blue' },
  { id: 'graphite', name: 'Graphite yellow' },
  { id: 'cobalt', name: 'White and cobalt' },
  { id: 'sky', name: 'Sky and tomato' },
  { id: 'walnut', name: 'Grey and walnut' },
  { id: 'wine', name: 'Wine and cherry' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];

export const DEFAULT_THEME: ThemeId = 'pearl';
export const THEME_STORAGE_KEY = 'room-theme';

export const isThemeId = (value: unknown): value is ThemeId =>
  THEMES.some(({ id }) => id === value);

// Runs before the first paint, so that the page never shows the wrong theme first
export const THEME_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(${JSON.stringify(
  THEMES.map(({ id }) => id),
)}.includes(t))document.documentElement.dataset.theme=t}catch(e){}`;
