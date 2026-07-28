import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import {
  useAddCartItemMutation,
  useClearCartRemoteMutation,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
  serverCartToLocalItems,
} from '@/features/cart/api/cartApi';
import {
  addToCart,
  clearCart,
  removeFromCart,
  setCartItems,
  updateQuantity,
} from '@/features/cart/slice/cartSlice';
import type { CartItem } from '@/shared/types';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';

export const useCartActions = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const items = useAppSelector((state) => state.cart.items);

  const [addCartItem] = useAddCartItemMutation();
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeCartItem] = useRemoveCartItemMutation();
  const [clearCartRemote] = useClearCartRemoteMutation();

  const syncFromServer = useCallback(
    (cart: { items: Parameters<typeof serverCartToLocalItems>[0]['items'] } & object) => {
      dispatch(setCartItems(serverCartToLocalItems(cart as Parameters<typeof serverCartToLocalItems>[0])));
    },
    [dispatch],
  );

  const addItem = useCallback(
    async (item: CartItem) => {
      dispatch(addToCart(item));

      if (!isAuthenticated) return;

      try {
        const cart = await addCartItem({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        }).unwrap();
        syncFromServer(cart);
      } catch (error) {
        dispatch(
          removeFromCart({
            productId: item.productId,
            variantId: item.variantId,
          }),
        );
        throw new Error(getApiErrorMessage(error));
      }
    },
    [addCartItem, dispatch, isAuthenticated, syncFromServer],
  );

  const setQuantity = useCallback(
    async (payload: { productId: string; variantId?: string; quantity: number }) => {
      const existing = items.find(
        (item) =>
          item.productId === payload.productId && item.variantId === payload.variantId,
      );

      dispatch(updateQuantity(payload));

      if (!isAuthenticated) return;

      try {
        if (payload.quantity <= 0) {
          if (existing?.cartItemId) {
            const cart = await removeCartItem(existing.cartItemId).unwrap();
            syncFromServer(cart);
          }
          return;
        }

        if (existing?.cartItemId) {
          const cart = await updateCartItem({
            itemId: existing.cartItemId,
            quantity: payload.quantity,
          }).unwrap();
          syncFromServer(cart);
          return;
        }

        const cart = await addCartItem({
          productId: payload.productId,
          variantId: payload.variantId,
          quantity: payload.quantity,
        }).unwrap();
        syncFromServer(cart);
      } catch (error) {
        if (existing) {
          dispatch(
            updateQuantity({
              productId: existing.productId,
              variantId: existing.variantId,
              quantity: existing.quantity,
            }),
          );
        }
        throw new Error(getApiErrorMessage(error));
      }
    },
    [addCartItem, dispatch, isAuthenticated, items, removeCartItem, syncFromServer, updateCartItem],
  );

  const removeItem = useCallback(
    async (payload: { productId: string; variantId?: string }) => {
      const existing = items.find(
        (item) =>
          item.productId === payload.productId && item.variantId === payload.variantId,
      );

      dispatch(removeFromCart(payload));

      if (!isAuthenticated || !existing?.cartItemId) return;

      try {
        const cart = await removeCartItem(existing.cartItemId).unwrap();
        syncFromServer(cart);
      } catch (error) {
        if (existing) dispatch(addToCart(existing));
        throw new Error(getApiErrorMessage(error));
      }
    },
    [dispatch, isAuthenticated, items, removeCartItem, syncFromServer],
  );

  const emptyCart = useCallback(async () => {
    dispatch(clearCart());
    if (!isAuthenticated) return;
    try {
      await clearCartRemote().unwrap();
    } catch {
      // Local clear already applied; remote clear is best-effort.
    }
  }, [clearCartRemote, dispatch, isAuthenticated]);

  return { addItem, setQuantity, removeItem, emptyCart };
};
