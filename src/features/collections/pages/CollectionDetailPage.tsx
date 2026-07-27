import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Breadcrumb, Pagination, Skeleton } from 'antd';
import { FolderOpenOutlined } from '@ant-design/icons';
import { useGetCollectionQuery } from '@/features/catalog/api/catalogApi';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import { ProductGrid } from '@/shared/components/ui/ProductGrid';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { DEFAULT_PRODUCT_FILTERS, ROUTES } from '@/shared/constants';
import styles from './collectionsPages.module.scss';

export default function CollectionDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get('page') ? Number(searchParams.get('page')) : 1;
  const pageSize = DEFAULT_PRODUCT_FILTERS.pageSize ?? 12;

  const {
    data: collection,
    isLoading: collectionLoading,
    isError: collectionError,
    refetch: refetchCollection,
  } = useGetCollectionQuery(slug, { skip: !slug });

  const productIds = collection?.productIds ?? [];

  const {
    data: productsData,
    isLoading: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useGetProductsQuery(
    {
      collection: slug,
      page: 1,
      pageSize: 100,
    },
    { skip: !slug || !collection },
  );

  const matchedProducts =
    productsData?.data.filter((product) =>
      productIds.length ? productIds.includes(product.id) : true,
    ) ?? [];

  const total = matchedProducts.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageProducts = matchedProducts.slice((page - 1) * pageSize, page * pageSize);

  if (collectionError || productsError) {
    return (
      <div className="container section">
        <ErrorState
          title="Collection not found"
          onRetry={() => {
            void refetchCollection();
            void refetchProducts();
          }}
        />
      </div>
    );
  }

  if (collectionLoading || !collection) {
    return (
      <div className="container section">
        <Skeleton.Image active style={{ width: '100%', height: 280 }} />
      </div>
    );
  }

  return (
    <>
      <PageMeta title={collection.name} description={collection.description} />

      <div className="container section">
        <Breadcrumb
          items={[
            { title: <Link to={ROUTES.home}>Home</Link> },
            { title: <Link to={ROUTES.collections}>Collections</Link> },
            { title: collection.name },
          ]}
          style={{ marginBottom: '1.5rem' }}
        />

        <div className={styles.detailHero}>
          <LazyImage
            src={collection.coverImage}
            alt=""
            wrapperClassName={styles.detailImage}
            fit="cover"
          />
          <div className={styles.detailOverlay}>
            <h1 className={styles.detailTitle}>{collection.name}</h1>
            <p className={styles.detailDescription}>{collection.description}</p>
          </div>
        </div>

        <ProductGrid
          products={pageProducts}
          isLoading={productsLoading}
          emptyFallback={
            <EmptyState
              icon={<FolderOpenOutlined />}
              title="Collection is empty"
              description="Products for this collection are being curated."
              ctaLabel="Browse collections"
              ctaHref={ROUTES.collections}
            />
          }
        />

        {totalPages > 1 ? (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2.5rem' }}>
            <Pagination
              current={page}
              total={total}
              pageSize={pageSize}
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
