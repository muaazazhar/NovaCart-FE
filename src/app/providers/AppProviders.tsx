import { useEffect, type ReactNode } from 'react';
import { App as AntApp, ConfigProvider, theme as antdTheme } from 'antd';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store, useAppSelector } from '@/app/store';
import { lightTheme, darkTheme, cssVariables } from '@/brand';
import { AppToaster } from '@/shared/components/feedback/AppToaster';

function ThemeBridge({ children }: { children: ReactNode }) {
  const mode = useAppSelector((state) => state.ui.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', mode);
    const vars = cssVariables[mode];
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [mode]);

  return (
    <ConfigProvider
      theme={{
        ...(mode === 'dark' ? darkTheme : lightTheme),
        algorithm:
          mode === 'dark'
            ? antdTheme.darkAlgorithm
            : antdTheme.defaultAlgorithm,
      }}
    >
      <AntApp>
        <AppToaster />
        {children}
      </AntApp>
    </ConfigProvider>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <ThemeBridge>{children}</ThemeBridge>
      </BrowserRouter>
    </Provider>
  );
}
