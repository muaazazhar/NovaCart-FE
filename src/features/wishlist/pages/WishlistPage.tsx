import { HeartOutlined } from '@ant-design/icons';
import { useMemo } from 'react';
import { useAppSelector } from '@/app/store';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import { ProductGrid } from '@/shared/components/ui/ProductGrid';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';

export default function WishlistPage() {
  const wishlistIds = useAppSelector((state) => state.wishlist.productIds);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useGetProductsQuery({ pageSize: 500 });

  const products = useMemo(
    () => (data?.data ?? []).filter((product) => wishlistIds.includes(product.id)),
    [data?.data, wishlistIds],
  );

  return (
    <>
      <PageMeta
        title="Wishlist"
        description="Items you have saved for later at NovaCart."
      />

      <div className="container section">
        <PageHeader
          title="Wishlist"
          description={
            wishlistIds.length
              ? `${wishlistIds.length} saved item${wishlistIds.length === 1 ? '' : 's'}.`
              : 'Save pieces you want to revisit.'
          }
        />

        {isError ? (
          <ErrorState onRetry={refetch} />
        ) : !isLoading && products.length === 0 ? (
          <EmptyState
            icon={<HeartOutlined />}
            title="Your wishlist is empty"
            description="Tap the heart on any product to save it here."
            ctaLabel="Browse shop"
            ctaHref={ROUTES.products}
          />
        ) : (
          <ProductGrid products={products} isLoading={isLoading} skeletonCount={4} />
        )}
      </div>
    </>
  );
}
