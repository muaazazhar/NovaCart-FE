import { Link, Outlet } from 'react-router-dom';
import { HomeOutlined } from '@ant-design/icons';
import { BrandLogo, PRODUCTS } from '@/brand';
import { ROUTES } from '@/shared/constants';
import styles from './AuthLayout.module.scss';

export function AuthLayout() {
  const product = PRODUCTS.novacart;

  return (
    <div className={styles.layout}>
      <aside className={styles.brandPanel} aria-hidden="false">
        <div className={styles.brandGlow} />
        <div className={styles.brandContent}>
          <BrandLogo product="novacart" size={48} color="#FFFFFF" />
          <p className={styles.eyebrow}>Welcome to</p>
          <h1 className={styles.brandTitle}>{product.name}</h1>
          <p className={styles.brandCopy}>
            {product.description} Sign in to track orders, save favorites, and
            pick up where you left off.
          </p>
          <p className={styles.brandCopy} style={{ opacity: 0.75, marginTop: 16 }}>
            Part of the Novalith Labs ecosystem.
          </p>
        </div>
      </aside>

      <section className={styles.formPanel}>
        <div className={styles.formWrap}>
          <Link
            to={ROUTES.home}
            className={styles.homeLink}
            aria-label="Back to home"
          >
            <HomeOutlined aria-hidden />
            <span>Home</span>
          </Link>
          <div className={styles.formCard}>
            <Outlet />
          </div>
        </div>
      </section>
    </div>
  );
}
