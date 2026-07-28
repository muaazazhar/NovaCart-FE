import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { roleFromAccessToken } from '@/shared/api/normalize';
import type { AuthResponse, User } from '@/shared/types';
import { STORAGE_KEYS } from '@/shared/constants';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

const loadUser = (): User | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return null;
    const user = JSON.parse(raw) as User;
    const token = localStorage.getItem(STORAGE_KEYS.accessToken);
    const jwtRole = roleFromAccessToken(token);
    // Heal sessions persisted before SUPER_ADMIN → admin mapping existed.
    if (jwtRole && jwtRole !== user.role) {
      const healed = { ...user, role: jwtRole };
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(healed));
      return healed;
    }
    return user;
  } catch {
    return null;
  }
};

const initialState: AuthState = {
  user: loadUser(),
  accessToken: localStorage.getItem(STORAGE_KEYS.accessToken),
  refreshToken: localStorage.getItem(STORAGE_KEYS.refreshToken),
  isAuthenticated: Boolean(localStorage.getItem(STORAGE_KEYS.accessToken)),
};

const persist = (state: AuthState) => {
  if (state.accessToken) {
    localStorage.setItem(STORAGE_KEYS.accessToken, state.accessToken);
  } else {
    localStorage.removeItem(STORAGE_KEYS.accessToken);
  }
  if (state.refreshToken) {
    localStorage.setItem(STORAGE_KEYS.refreshToken, state.refreshToken);
  } else {
    localStorage.removeItem(STORAGE_KEYS.refreshToken);
  }
  if (state.user) {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(state.user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.user);
  }
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthResponse>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;
      persist(state);
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (!state.user) return;
      state.user = { ...state.user, ...action.payload };
      persist(state);
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      persist(state);
    },
  },
});

export const { setCredentials, updateUser, logout } = authSlice.actions;
export const authReducer = authSlice.reducer;
