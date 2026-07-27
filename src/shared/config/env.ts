export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'NovaCart',
  appUrl: import.meta.env.VITE_APP_URL || 'http://localhost:5173',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
  useMock: String(import.meta.env.VITE_USE_MOCK).toLowerCase() !== 'false',
  defaultTheme: (import.meta.env.VITE_DEFAULT_THEME as 'light' | 'dark') || 'light',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || 'support@novacart.app',
} as const;
