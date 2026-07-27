import { Skeleton } from 'antd';
import styles from './PageSkeleton.module.scss';

interface PageSkeletonProps {
  variant?: 'list' | 'detail' | 'grid' | 'table' | 'hero-grid';
  count?: number;
}

/**
 * Shared page-level loading layouts for API-driven screens.
 */
export function PageSkeleton({
  variant = 'list',
  count = 6,
}: PageSkeletonProps) {
  if (variant === 'table') {
    return (
      <div className={styles.table}>
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className={styles.detail}>
        <Skeleton.Image active className={styles.detailMedia} />
        <div className={styles.detailCopy}>
          <Skeleton active paragraph={{ rows: 8 }} />
        </div>
      </div>
    );
  }

  if (variant === 'hero-grid') {
    return (
      <div className={styles.heroGrid}>
        {Array.from({ length: count }, (_, index) => (
          <div key={`hero-skel-${index}`} className={styles.heroCard}>
            <Skeleton.Image active className={styles.heroImage} />
            <Skeleton active title={{ width: '60%' }} paragraph={{ rows: 1 }} />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'grid') {
    return (
      <div className={styles.grid}>
        {Array.from({ length: count }, (_, index) => (
          <div key={`grid-skel-${index}`} className={styles.gridCard}>
            <Skeleton.Image active className={styles.gridImage} />
            <Skeleton active title={{ width: '70%' }} paragraph={{ rows: 2 }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {Array.from({ length: count }, (_, index) => (
        <div key={`list-skel-${index}`} className={styles.listRow}>
          <Skeleton active avatar paragraph={{ rows: 2 }} />
        </div>
      ))}
    </div>
  );
}
