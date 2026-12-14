// Theme: light by default, dark when chosen. Saved in localStorage.
export const THEME_KEY = 'theme';

/** Runs before paint (inlined in <head>) so there is no flash of the wrong theme. */
export const themeInitScript = `try{if(localStorage.getItem('${THEME_KEY}')==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  try {
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  } catch {}
}
