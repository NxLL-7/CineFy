import { create } from 'zustand';

// Store the theme in localStorage so it persists
export const useThemeStore = create((set) => ({
  theme: localStorage.getItem('theme-preference') || 'blue',
  toggleTheme: () => set((state) => {
    const newTheme = state.theme === 'blue' ? 'rose' : 'blue';
    localStorage.setItem('theme-preference', newTheme);
    // Directly apply to document for global CSS variable effect
    document.documentElement.setAttribute('data-theme', newTheme);
    return { theme: newTheme };
  }),
  initTheme: () => {
    const currentTheme = localStorage.getItem('theme-preference') || 'blue';
    document.documentElement.setAttribute('data-theme', currentTheme);
  }
}));
