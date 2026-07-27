import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Button,
  Checkbox,
  InputNumber,
  Pagination,
  Select,
  Skeleton,
} from 'antd';
import { FilterOutlined } from '@ant-design/icons';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import {
  useGetBrandsQuery,
  useGetCategoriesQuery,
} from '@/features/catalog/api/catalogApi';
import { ProductGrid } from '@/shared/components/ui/ProductGrid';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { DEFAULT_PRODUCT_FILTERS } from '@/shared/constants';
import type { ProductFilters } from '@/shared/types';
import { formatNumber } from '@/shared/utils/format';
import styles from './productsPage.module.scss';

type SortOption = NonNullable<ProductFilters['sort']>;

const SORT_OPTIONS: Array<{ label: string; value: SortOption }> = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: low to high', value: 'price-asc' },
  { label: 'Price: high to low', value: 'price-desc' },
  { label: 'Top rated', value: 'rating' },
  { label: 'Newest', value: 'newest' },
];

const parseFilters = (params: URLSearchParams): ProductFilters => ({
  category: params.get('category') || undefined,
  brand: params.get('brand') || undefined,
  minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
  maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
  inStock: params.get('inStock') === 'true' ? true : undefined,
  sort: (params.get('sort') as SortOption) || DEFAULT_PRODUCT_FILTERS.sort,
  page: params.get('page') ? Number(params.get('page')) : DEFAULT_PRODUCT_FILTERS.page,
  pageSize: DEFAULT_PRODUCT_FILTERS.pageSize,
});

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const { data: categories, isLoading: categoriesLoading } = useGetCategoriesQuery();
  const { data: brands, isLoading: brandsLoading } = useGetBrandsQuery();

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetProductsQuery(filters);

  const updateParams = useCallback(
    (updates: Record<string, string | number | boolean | undefined | null>) => {
      const next = new URLSearchParams(searchParams);

      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });

      if (!('page' in updates) && Object.keys(updates).length > 0) {
        next.set('page', '1');
      }

      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const clearFilters = () => setSearchParams({}, { replace: true });

  const sidebarLoading = categoriesLoading || brandsLoading;

  return (
    <>
      <PageMeta
        title="Shop"
        description="Browse the full NovaCart catalog with filters for category, brand, price, and availability."
      />

      <div className="container section">
        <PageHeader
          title="Shop all"
          description="Filter by category, brand, and price to find pieces that fit your rhythm."
        />

        <div className="storefront-layout storefront-layout--sidebar">
          <aside className={`${styles.sidebar} glass`} aria-label="Product filters">
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Category</span>
              {sidebarLoading ? (
                <Skeleton.Input active block />
              ) : (
                <Select
                  allowClear
                  placeholder="All categories"
                  value={filters.category}
                  onChange={(value) => updateParams({ category: value })}
                  options={categories?.map((category) => ({
                    label: category.name,
                    value: category.slug,
                  }))}
                  style={{ width: '100%' }}
                />
              )}
            </div>

            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Brand</span>
              {sidebarLoading ? (
                <Skeleton.Input active block />
              ) : (
                <Select
                  allowClear
                  placeholder="All brands"
                  value={filters.brand}
                  onChange={(value) => updateParams({ brand: value })}
                  options={brands?.map((brand) => ({
                    label: brand.name,
                    value: brand.slug,
                  }))}
                  style={{ width: '100%' }}
                />
              )}
            </div>

            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Price range</span>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <InputNumber
                  placeholder="Min"
                  min={0}
                  value={filters.minPrice}
                  onChange={(value) => updateParams({ minPrice: value ?? undefined })}
                  style={{ width: '100%' }}
                  prefix="$"
                />
                <span aria-hidden="true">–</span>
                <InputNumber
                  placeholder="Max"
                  min={0}
                  value={filters.maxPrice}
                  onChange={(value) => updateParams({ maxPrice: value ?? undefined })}
                  style={{ width: '100%' }}
                  prefix="$"
                />
              </div>
            </div>

            <div className={styles.filterGroup}>
              <Checkbox
                checked={Boolean(filters.inStock)}
                onChange={(event) =>
                  updateParams({ inStock: event.target.checked ? true : undefined })
                }
              >
                In stock only
              </Checkbox>
            </div>

            <Button block icon={<FilterOutlined />} onClick={clearFilters}>
              Clear filters
            </Button>
          </aside>

          <div>
            <div className={styles.toolbar}>
              <p className={styles.resultCount}>
                {data ? `${formatNumber(data.total)} products` : 'Loading products…'}
              </p>
              <Select
                value={filters.sort}
                onChange={(value) => updateParams({ sort: value })}
                options={SORT_OPTIONS}
                style={{ minWidth: 200 }}
                aria-label="Sort products"
              />
            </div>

            {isError ? (
              <ErrorState onRetry={refetch} />
            ) : (
              <>
                <ProductGrid
                  products={data?.data ?? []}
                  isLoading={isLoading || isFetching}
                  emptyFallback={
                    <EmptyState
                      icon={<FilterOutlined />}
                      title="No products match"
                      description="Try adjusting your filters or browse the full catalog."
                      ctaLabel="Clear filters"
                      onCtaClick={clearFilters}
                    />
                  }
                />

                {data && data.totalPages > 1 ? (
                  <div className={styles.paginationWrap}>
                    <Pagination
                      current={data.page}
                      total={data.total}
                      pageSize={data.pageSize}
                      showSizeChanger={false}
                      onChange={(page) => updateParams({ page })}
                    />
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
