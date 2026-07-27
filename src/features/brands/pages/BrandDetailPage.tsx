import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Breadcrumb, Pagination, Skeleton } from 'antd';
import { ShopOutlined } from '@ant-design/icons';
import { useGetBrandQuery } from '@/features/catalog/api/catalogApi';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import { ProductGrid } from '@/shared/components/ui/ProductGrid';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { DEFAULT_PRODUCT_FILTERS, ROUTES } from '@/shared/constants';
import styles from './brandsPages.module.scss';

export default function BrandDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get('page') ? Number(searchParams.get('page')) : 1;

  const {
    data: brand,
    isLoading: brandLoading,
    isError: brandError,
    refetch: refetchBrand,
  } = useGetBrandQuery(slug, { skip: !slug });

  const {
    data: productsData,
    isLoading: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useGetProductsQuery(
    {
      brand: slug,
      page,
      pageSize: DEFAULT_PRODUCT_FILTERS.pageSize,
    },
    { skip: !slug },
  );

  if (brandError || productsError) {
    return (
      <div className="container section">
        <ErrorState
          title="Brand not found"
          onRetry={() => {
            void refetchBrand();
            void refetchProducts();
          }}
        />
      </div>
    );
  }

  if (brandLoading || !brand) {
    return (
      <div className="container section">
        <Skeleton active avatar paragraph={{ rows: 2 }} />
      </div>
    );
  }

  return (
    <>
      <PageMeta title={brand.name} description={brand.description} />

      <div className="container section">
        <Breadcrumb
          items={[
            { title: <Link to={ROUTES.home}>Home</Link> },
            { title: <Link to={ROUTES.brands}>Brands</Link> },
            { title: brand.name },
          ]}
          style={{ marginBottom: '1.5rem' }}
        />

        <header className={`${styles.brandHero} glass`}>
          <LazyImage
            src={brand.logo}
            alt=""
            className={styles.brandLogoLarge}
            wrapperClassName={styles.brandLogoLarge}
            fit="cover"
          />
          <div>
            <h1 className={styles.brandTitle}>{brand.name}</h1>
            <p className={styles.brandDescription}>{brand.description}</p>
          </div>
        </header>

        <ProductGrid
          products={productsData?.data ?? []}
          isLoading={productsLoading}
          emptyFallback={
            <EmptyState
              icon={<ShopOutlined />}
              title="No products from this brand"
              description="Check back as we expand this label's assortment."
              ctaLabel="Browse all brands"
              ctaHref={ROUTES.brands}
            />
          }
        />

        {productsData && productsData.totalPages > 1 ? (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2.5rem' }}>
            <Pagination
              current={productsData.page}
              total={productsData.total}
              pageSize={productsData.pageSize}
              showSizeChanger={false}
              onChange={(nextPage) =>
                setSearchParams({ page: String(nextPage) }, { replace: true })
              }
            />
          </div>
        ) : null}
      </div>
    </>
  );
}
