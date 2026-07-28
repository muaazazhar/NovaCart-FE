import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import {
  serverCartToLocalItems,
  useAddCartItemMutation,
  useLazyGetCartQuery,
} from '@/features/cart/api/cartApi';
import { setCartItems } from '@/features/cart/slice/cartSlice';

/**
 * When authenticated, merge any guest localStorage cart into the server cart,
 * then hydrate Redux from the API so badge, cart page, and checkout agree.
 */
export function CartSync() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const localItems = useAppSelector((state) => state.cart.items);
  const [fetchCart] = useLazyGetCartQuery();
  const [addCartItem] = useAddCartItemMutation();
  const syncedForUser = useRef<string | false>(false);
  const userId = useAppSelector((state) => state.auth.user?.id);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      syncedForUser.current = false;
      return;
    }

    if (syncedForUser.current === userId) return;
    syncedForUser.current = userId;

    let cancelled = false;

    void (async () => {
      try {
        const guestItems = [...localItems];
        let cart = await fetchCart().unwrap();

        if (guestItems.length) {
          const serverKeys = new Set(
            cart.items.map(
              (item) => `${item.productId}:${item.variantId ?? ''}`,
            ),
          );

          for (const item of guestItems) {
            const key = `${item.productId}:${item.variantId ?? ''}`;
            if (serverKeys.has(key)) continue;
            cart = await addCartItem({
              productId: item.productId,
              variantId: item.variantId,
              quantity: item.quantity,
            }).unwrap();
            serverKeys.add(key);
          }
        }

        if (!cancelled) {
          dispatch(setCartItems(serverCartToLocalItems(cart)));
        }
      } catch {
        // Keep local cart if sync fails (offline / mock).
      }
    })();

    return () => {
      cancelled = true;
    };
    // Only re-sync when auth identity changes, not on every local cart edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, userId]);

  return null;
}
