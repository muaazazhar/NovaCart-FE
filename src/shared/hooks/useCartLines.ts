import { useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { removeFromCart } from '@/features/cart/slice/cartSlice';
import { useProductsByIds } from '@/shared/hooks/useProductsByIds';
import type { CartLine } from '@/shared/types';

export const useCartLines = () => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const productIds = useMemo(
    () => cartItems.map((item) => item.productId),
    [cartItems],
  );

  const { productsById, missingIds, isLoading } = useProductsByIds(productIds);

  useEffect(() => {
    missingIds.forEach((productId) => {
      dispatch(removeFromCart({ productId }));
    });
  }, [dispatch, missingIds]);

  const lines = useMemo<CartLine[]>(() => {
    if (!cartItems.length) return [];

    return cartItems.reduce<CartLine[]>((accumulator, item) => {
      const product = productsById[item.productId];
      if (!product) return accumulator;

      const variant = item.variantId
        ? product.variants.find((entry) => entry.id === item.variantId)
        : undefined;

      const unitPrice = variant?.price ?? product.price;

      accumulator.push({
        ...item,
        product,
        variant,
        lineTotal: unitPrice * item.quantity,
      });

      return accumulator;
    }, []);
  }, [cartItems, productsById]);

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
    isLoading: isLoading && cartItems.length > 0 && lines.length === 0,
  };
};
