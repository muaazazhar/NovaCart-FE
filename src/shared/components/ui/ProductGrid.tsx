import type { ReactNode } from 'react';
import type { Product } from '@/shared/types';
import { ProductCard } from '@/shared/components/ui/ProductCard';
import { Skeleton } from 'antd';

export interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  skeletonCount?: number;
  className?: string;
  emptyFallback?: ReactNode;
}

const ProductSkeleton = () => (
  <div className="product-grid__skeleton">
    <Skeleton.Image active className="product-grid__skeleton-image" />
    <Skeleton active paragraph={{ rows: 2 }} title={{ width: '70%' }} />
  </div>
);

export const ProductGrid = ({
  products,
  isLoading = false,
  skeletonCount = 8,
  className = '',
  emptyFallback = null,
}: ProductGridProps) => {
  if (isLoading) {
    return (
      <div className={`product-grid ${className}`.trim()}>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <ProductSkeleton key={`product-skeleton-${index}`} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return emptyFallback ? <>{emptyFallback}</> : null;
  }

  return (
    <div className={`product-grid ${className}`.trim()}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
