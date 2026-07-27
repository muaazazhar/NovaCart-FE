import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from '@/shared/types';
import { STORAGE_KEYS } from '@/shared/constants';
import { env } from '@/shared/config/env';

const loadTheme = (): ThemeMode => {
  const stored = localStorage.getItem(STORAGE_KEYS.theme) as ThemeMode | null;
  if (stored === 'light' || stored === 'dark') return stored;
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  return env.defaultTheme;
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: loadTheme(),
    mobileNavOpen: false,
    searchOpen: false,
  },
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload;
      localStorage.setItem(STORAGE_KEYS.theme, action.payload);
      document.documentElement.setAttribute('data-theme', action.payload);
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem(STORAGE_KEYS.theme, state.theme);
      document.documentElement.setAttribute('data-theme', state.theme);
    },
    setMobileNavOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileNavOpen = action.payload;
    },
    setSearchOpen: (state, action: PayloadAction<boolean>) => {
      state.searchOpen = action.payload;
    },
  },
});

export const { setTheme, toggleTheme, setMobileNavOpen, setSearchOpen } =
  uiSlice.actions;
export const uiReducer = uiSlice.reducer;
