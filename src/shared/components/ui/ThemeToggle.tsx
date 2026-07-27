import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { toggleTheme } from '@/app/slices/uiSlice';

export function ThemeToggle() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);

  return (
    <Button
      type="text"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      icon={theme === 'dark' ? <SunOutlined /> : <MoonOutlined />}
      onClick={() => dispatch(toggleTheme())}
    />
  );
}
