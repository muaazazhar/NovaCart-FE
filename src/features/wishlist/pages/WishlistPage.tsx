import { HeartOutlined } from '@ant-design/icons';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { removeFromWishlist } from '@/features/wishlist/slice/wishlistSlice';
import { useProductsByIds } from '@/shared/hooks/useProductsByIds';
import { ProductGrid } from '@/shared/components/ui/ProductGrid';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';

export default function WishlistPage() {
  const dispatch = useAppDispatch();
  const wishlistIds = useAppSelector((state) => state.wishlist.productIds);
  const { products, missingIds, isLoading } = useProductsByIds(wishlistIds);

  useEffect(() => {
    missingIds.forEach((productId) => {
      dispatch(removeFromWishlist(productId));
    });
  }, [dispatch, missingIds]);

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

        {!isLoading && products.length === 0 ? (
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
