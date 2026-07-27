import { Link } from 'react-router-dom';
import { Button } from 'antd';
import { HomeOutlined, SearchOutlined } from '@ant-design/icons';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import styles from './feedbackPages.module.scss';

export default function NotFoundPage() {
  return (
    <>
      <PageMeta
        title="Page not found"
        description="The page you are looking for does not exist."
      />

      <div className={`container section ${styles.page}`}>
        <div className={`${styles.inner} glass`} style={{ padding: '2.5rem 2rem', borderRadius: '24px' }}>
          <p className={styles.code} aria-hidden="true">
            404
          </p>
          <h1 className={styles.title}>Page not found</h1>
          <p className={styles.description}>
            The link may be broken or the page may have moved. Head back home or
            search the catalog.
          </p>
          <div className={styles.actions}>
            <Link to={ROUTES.home}>
              <Button type="primary" size="large" icon={<HomeOutlined />}>
                Back to home
              </Button>
            </Link>
            <Link to={ROUTES.search}>
              <Button size="large" icon={<SearchOutlined />}>
                Search products
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
