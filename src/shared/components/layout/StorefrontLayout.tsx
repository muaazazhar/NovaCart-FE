import { Outlet } from 'react-router-dom';
import { ShoppingAssistant } from '@/features/assistant/components/ShoppingAssistant';
import { StorefrontHeader } from './StorefrontHeader';
import { StorefrontFooter } from './StorefrontFooter';
import styles from './StorefrontLayout.module.scss';

export function StorefrontLayout() {
  return (
    <div className={styles.layout}>
      <StorefrontHeader />
      <main className={styles.main}>
        <Outlet />
      </main>
      <StorefrontFooter />
      <ShoppingAssistant />
    </div>
  );
}
