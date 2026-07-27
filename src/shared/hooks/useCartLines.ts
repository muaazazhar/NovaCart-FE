import { useMemo } from 'react';
import { useAppSelector } from '@/app/store';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import type { CartLine } from '@/shared/types';

const CART_PRODUCT_PAGE_SIZE = 500;

export const useCartLines = () => {
  const cartItems = useAppSelector((state) => state.cart.items);

  const { data, isLoading, isFetching } = useGetProductsQuery({
    page: 1,
    pageSize: CART_PRODUCT_PAGE_SIZE,
  });

  const lines = useMemo<CartLine[]>(() => {
    if (!data?.data.length || !cartItems.length) return [];

    const productMap = new Map(data.data.map((product) => [product.id, product]));

    return cartItems.reduce<CartLine[]>((accumulator, item) => {
      const product = productMap.get(item.productId);
      if (!product) return accumulator;

      const variant = item.variantId
        ? product.variants.find((entry) => entry.id === item.variantId)
        : undefined;

      const unitPrice = variant?.price ?? product.price;
      const lineTotal = unitPrice * item.quantity;

      accumulator.push({
        ...item,
        product,
        variant,
        lineTotal,
      });

      return accumulator;
    }, []);
  }, [cartItems, data?.data]);

  const subtotal = useMemo(
    () => lines.reduce((total, line) => total + line.lineTotal, 0),
    [lines],
  );

  const itemCount = useMemo(
    () => cartItems.reduce((count, item) => count + item.quantity, 0),
    [cartItems],
  );

  return {
    lines,
    subtotal,
    itemCount,
    isLoading: isLoading || isFetching,
  };
};
