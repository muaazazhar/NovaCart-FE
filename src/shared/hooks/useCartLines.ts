import { useEffect, useMemo, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { removeFromCart } from '@/features/cart/slice/cartSlice';
import { useProductsByIds } from '@/shared/hooks/useProductsByIds';
import type { CartLine } from '@/shared/types';

export const useCartLines = () => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const prunedKeyRef = useRef('');
  const productIds = useMemo(
    () => cartItems.map((item) => item.productId),
    [cartItems],
  );

  const { productsById, missingIds, isLoading } = useProductsByIds(productIds);

  useEffect(() => {
    if (isLoading || !cartItems.length) return;

    const unresolved = cartItems.filter((item) => !productsById[item.productId]);
    if (!unresolved.length) {
      prunedKeyRef.current = '';
      return;
    }

    const key = unresolved
      .map((item) => `${item.productId}:${item.variantId ?? ''}`)
      .sort()
      .join('|');

    if (prunedKeyRef.current === key) return;
    prunedKeyRef.current = key;

    const productIdsToDrop = [
      ...new Set([...missingIds, ...unresolved.map((item) => item.productId)]),
    ];

    productIdsToDrop.forEach((productId) => {
      dispatch(removeFromCart({ productId }));
    });
  }, [cartItems, dispatch, isLoading, missingIds, productsById]);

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

  // Badge and page counts stay aligned with resolvable lines.
  const itemCount = useMemo(
    () => lines.reduce((count, item) => count + item.quantity, 0),
    [lines],
  );

  return {
    lines,
    subtotal,
    itemCount,
    rawItemCount: cartItems.reduce((count, item) => count + item.quantity, 0),
    isLoading: isLoading && cartItems.length > 0 && lines.length === 0,
  };
};
