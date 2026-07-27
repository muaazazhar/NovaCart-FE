import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Input, Pagination, Select } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import {
  useGetBrandsQuery,
  useGetCategoriesQuery,
} from '@/features/catalog/api/catalogApi';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { ProductGrid } from '@/shared/components/ui/ProductGrid';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { DEFAULT_PRODUCT_FILTERS } from '@/shared/constants';
import type { ProductFilters } from '@/shared/types';
import { formatNumber } from '@/shared/utils/format';

type SortOption = NonNullable<ProductFilters['sort']>;

const SORT_OPTIONS: Array<{ label: string; value: SortOption }> = [
  { label: 'Relevance', value: 'featured' },
  { label: 'Price: low to high', value: 'price-asc' },
  { label: 'Price: high to low', value: 'price-desc' },
  { label: 'Top rated', value: 'rating' },
  { label: 'Newest', value: 'newest' },
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const debouncedQuery = useDebounce(query, 300);

  const filters = useMemo<ProductFilters>(
    () => ({
      q: debouncedQuery || undefined,
      category: searchParams.get('category') || undefined,
      brand: searchParams.get('brand') || undefined,
      sort: (searchParams.get('sort') as SortOption) || DEFAULT_PRODUCT_FILTERS.sort,
      page: searchParams.get('page') ? Number(searchParams.get('page')) : 1,
      pageSize: DEFAULT_PRODUCT_FILTERS.pageSize,
    }),
    [debouncedQuery, searchParams],
  );

  const { data: categories } = useGetCategoriesQuery();
  const { data: brands } = useGetBrandsQuery();

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetProductsQuery(filters, { skip: !debouncedQuery });

  const updateParams = useCallback(
    (updates: Record<string, string | number | undefined | null>) => {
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

  return (
    <>
      <PageMeta
        title={query ? `Search: ${query}` : 'Search'}
        description="Search the NovaCart catalog."
      />

      <div className="container section">
        <PageHeader
          title="Search"
          description="Find products by name, description, or tags."
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
          <Input
            size="large"
            prefix={<SearchOutlined />}
            placeholder="Search products…"
            value={query}
            onChange={(event) => updateParams({ q: event.target.value, page: 1 })}
            allowClear
            aria-label="Search query"
          />

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              alignItems: 'center',
            }}
          >
            <Select
              allowClear
              placeholder="Category"
              value={filters.category}
              onChange={(value) => updateParams({ category: value })}
              options={categories?.map((category) => ({
                label: category.name,
                value: category.slug,
              }))}
              style={{ minWidth: 160 }}
            />
            <Select
              allowClear
              placeholder="Brand"
              value={filters.brand}
              onChange={(value) => updateParams({ brand: value })}
              options={brands?.map((brand) => ({
                label: brand.name,
                value: brand.slug,
              }))}
              style={{ minWidth: 160 }}
            />
            <Select
              value={filters.sort}
              onChange={(value) => updateParams({ sort: value })}
              options={SORT_OPTIONS}
              style={{ minWidth: 180 }}
              aria-label="Sort results"
            />
          </div>
        </div>

        {!debouncedQuery ? (
          <EmptyState
            icon={<SearchOutlined />}
            title="Start typing to search"
            description="Enter a product name, keyword, or tag to see matching results."
          />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : (
          <>
            <p className="text-muted" style={{ marginBottom: '1.25rem' }}>
              {data
                ? `${formatNumber(data.total)} result${data.total === 1 ? '' : 's'} for “${debouncedQuery}”`
                : 'Searching…'}
            </p>
            <ProductGrid
              products={data?.data ?? []}
              isLoading={isLoading || isFetching}
              emptyFallback={
                <EmptyState
                  icon={<SearchOutlined />}
                  title="No results found"
                  description={`We couldn't find anything matching “${debouncedQuery}”. Try another term.`}
                />
              }
            />
            {data && data.totalPages > 1 ? (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2.5rem' }}>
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
    </>
  );
}
