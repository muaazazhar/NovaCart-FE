import { Link } from 'react-router-dom';
import { Skeleton } from 'antd';
import { useGetBrandsQuery } from '@/features/catalog/api/catalogApi';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import { formatNumber } from '@/shared/utils/format';
import styles from './brandsPages.module.scss';

export default function BrandsPage() {
  const { data: brands, isLoading, isError, refetch } = useGetBrandsQuery();

  return (
    <>
      <PageMeta
        title="Brands"
        description="Shop NovaCart by brand — independent labels and studio partners."
      />

      <div className="container section">
        <PageHeader
          title="Brands"
          description="Meet the makers behind the pieces we carry."
        />

        {isError ? (
          <ErrorState onRetry={refetch} />
        ) : isLoading ? (
          <div className={styles.grid}>
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={`brand-skeleton-${index}`} active avatar paragraph={{ rows: 2 }} />
            ))}
          </div>
        ) : (
          <div className={styles.grid}>
            {brands?.map((brand) => (
              <Link key={brand.id} to={ROUTES.brandDetail(brand.slug)} className={styles.card}>
                <LazyImage
                  src={brand.logo}
                  alt=""
                  className={styles.logo}
                  wrapperClassName={styles.logo}
                  fit="cover"
                />
                <h2 className={styles.cardTitle}>{brand.name}</h2>
                <p className={styles.cardDescription}>{brand.description}</p>
                <span className={styles.cardMeta}>
                  {formatNumber(brand.productCount)} products
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
