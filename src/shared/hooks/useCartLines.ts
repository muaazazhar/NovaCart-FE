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
    // Only drop legacy mock IDs — never prune on transient fetch failures
    // (that previously emptied the cart while the badge still showed items).
    if (isLoading || !cartItems.length || !missingIds.length) return;

    const legacyMissing = missingIds.filter((id) =>
      cartItems.some((item) => item.productId === id),
    );
    if (!legacyMissing.length) return;

    const key = [...legacyMissing].sort().join('|');
    if (prunedKeyRef.current === key) return;
    prunedKeyRef.current = key;

    // Keep server-backed lines; only strip IDs known to be old mock fixtures.
    legacyMissing.forEach((productId) => {
      const item = cartItems.find((entry) => entry.productId === productId);
      if (item && !item.cartItemId) {
        dispatch(removeFromCart({ productId }));
      }
    });
  }, [cartItems, dispatch, isLoading, missingIds]);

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
