import { Link } from 'react-router-dom';
import { Button } from 'antd';
import { HomeOutlined, ReloadOutlined } from '@ant-design/icons';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import styles from './feedbackPages.module.scss';

export interface ServerErrorPageProps {
  onRetry?: () => void;
}

export default function ServerErrorPage({ onRetry }: ServerErrorPageProps) {
  return (
    <>
      <PageMeta
        title="Something went wrong"
        description="NovaCart encountered an unexpected error."
      />

      <div className={`container section ${styles.page}`}>
        <div className={`${styles.inner} glass`} style={{ padding: '2.5rem 2rem', borderRadius: '24px' }}>
          <p className={styles.code} aria-hidden="true">
            500
          </p>
          <h1 className={styles.title}>Something went wrong</h1>
          <p className={styles.description}>
            We hit an unexpected error. Try again, or return home while we sort
            things out.
          </p>
          <div className={styles.actions}>
            {onRetry ? (
              <Button type="primary" size="large" icon={<ReloadOutlined />} onClick={onRetry}>
                Try again
              </Button>
            ) : null}
            <Link to={ROUTES.home}>
              <Button size="large" icon={<HomeOutlined />}>
                Back to home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
