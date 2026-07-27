import { Link } from 'react-router-dom';
import { Skeleton } from 'antd';
import { useGetCollectionsQuery } from '@/features/catalog/api/catalogApi';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import styles from './collectionsPages.module.scss';

export default function CollectionsPage() {
  const { data: collections, isLoading, isError, refetch } = useGetCollectionsQuery();

  return (
    <>
      <PageMeta
        title="Collections"
        description="Seasonal edits and curated collections at NovaCart."
      />

      <div className="container section">
        <PageHeader
          title="Collections"
          description="Editorial groupings built around mood, season, and use."
        />

        {isError ? (
          <ErrorState onRetry={refetch} />
        ) : isLoading ? (
          <div className={styles.grid}>
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton.Image
                key={`collection-skeleton-${index}`}
                active
                style={{ width: '100%', height: 320 }}
              />
            ))}
          </div>
        ) : (
          <div className={styles.grid}>
            {collections?.map((collection) => (
              <Link
                key={collection.id}
                to={ROUTES.collectionDetail(collection.slug)}
                className={styles.card}
              >
                <LazyImage
                  src={collection.coverImage}
                  alt={collection.name}
                  wrapperClassName={styles.cover}
                  fit="cover"
                />
                <div className={styles.overlay}>
                  <h2 className={styles.title}>{collection.name}</h2>
                  <p className={styles.description}>{collection.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
