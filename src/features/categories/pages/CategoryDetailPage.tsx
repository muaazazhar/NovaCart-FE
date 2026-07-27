import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AppstoreOutlined } from '@ant-design/icons';
import { Breadcrumb, Pagination, Skeleton } from 'antd';
import {
  useGetCategoryQuery,
  useGetCategoriesQuery,
} from '@/features/catalog/api/catalogApi';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import { ProductGrid } from '@/shared/components/ui/ProductGrid';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { DEFAULT_PRODUCT_FILTERS, ROUTES } from '@/shared/constants';
import styles from './categoriesPages.module.scss';

export default function CategoryDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get('page') ? Number(searchParams.get('page')) : 1;

  const {
    data: category,
    isLoading: categoryLoading,
    isError: categoryError,
    refetch: refetchCategory,
  } = useGetCategoryQuery(slug, { skip: !slug });

  useGetCategoriesQuery();

  const {
    data: productsData,
    isLoading: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useGetProductsQuery(
    {
      category: slug,
      page,
      pageSize: DEFAULT_PRODUCT_FILTERS.pageSize,
    },
    { skip: !slug },
  );

  if (categoryError || productsError) {
    return (
      <div className="container section">
        <ErrorState
          title="Category not found"
          onRetry={() => {
            void refetchCategory();
            void refetchProducts();
          }}
        />
      </div>
    );
  }

  if (categoryLoading || !category) {
    return (
      <div className="container section">
        <Skeleton active paragraph={{ rows: 2 }} />
        <Skeleton.Image active style={{ width: '100%', height: 220, marginTop: '1.5rem' }} />
      </div>
    );
  }

  return (
    <>
      <PageMeta title={category.name} description={category.description} />

      <div className="container section">
        <Breadcrumb
          items={[
            { title: <Link to={ROUTES.home}>Home</Link> },
            { title: <Link to={ROUTES.categories}>Categories</Link> },
            { title: category.name },
          ]}
          style={{ marginBottom: '1.5rem' }}
        />

        <div className={styles.heroBanner}>
          <LazyImage
            src={category.image}
            alt=""
            wrapperClassName={styles.heroImage}
            fit="cover"
          />
          <div className={styles.heroOverlay}>
            <h1 className={styles.heroTitle}>{category.name}</h1>
            <p className={styles.heroDescription}>{category.description}</p>
          </div>
        </div>

        <ProductGrid
          products={productsData?.data ?? []}
          isLoading={productsLoading}
          emptyFallback={
            <EmptyState
              icon={<AppstoreOutlined />}
              title="No products yet"
              description="This category is being refreshed. Check back soon."
              ctaLabel="Browse all products"
              ctaHref={ROUTES.products}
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
