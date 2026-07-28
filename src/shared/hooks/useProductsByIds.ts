import { useEffect, useMemo, useState } from 'react';
import { useAppDispatch } from '@/app/store';
import { productApi } from '@/features/product/api/productApi';
import type { Product } from '@/shared/types';
import { isLegacyMockProductId } from '@/shared/utils/legacyIds';

export const useProductsByIds = (productIds: string[]) => {
  const dispatch = useAppDispatch();
  const [productsById, setProductsById] = useState<Record<string, Product>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [missingIds, setMissingIds] = useState<string[]>([]);

  const uniqueIds = useMemo(
    () => [...new Set(productIds.filter(Boolean))],
    [productIds],
  );
  const idsKey = uniqueIds.join('|');

  useEffect(() => {
    let cancelled = false;

    if (!uniqueIds.length) {
      setProductsById({});
      setMissingIds([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    void (async () => {
      const results = await Promise.all(
        uniqueIds.map(async (id) => {
          if (isLegacyMockProductId(id)) {
            return { id, product: null, legacy: true as const };
          }
          try {
            // BE accepts id or slug on GET /products/:idOrSlug
            const product = await dispatch(
              productApi.endpoints.getProductBySlug.initiate(id),
            ).unwrap();
            return { id, product, legacy: false as const };
          } catch {
            return { id, product: null, legacy: false as const };
          }
        }),
      );

      if (cancelled) return;

      const next: Record<string, Product> = {};
      const missing: string[] = [];

      results.forEach(({ id, product, legacy }) => {
        if (product) next[id] = product;
        else if (legacy) missing.push(id);
      });

      setProductsById(next);
      setMissingIds(missing);
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch, idsKey, uniqueIds]);

  const products = useMemo(
    () => uniqueIds.map((id) => productsById[id]).filter(Boolean) as Product[],
    [productsById, uniqueIds],
  );

  return { products, productsById, missingIds, isLoading };
};
