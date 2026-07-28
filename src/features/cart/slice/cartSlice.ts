import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem } from '@/shared/types';
import { STORAGE_KEYS } from '@/shared/constants';
import { filterLegacyMockCartItems } from '@/shared/utils/legacyIds';

interface CartState {
  items: CartItem[];
}

const loadCart = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.cart);
    const items = raw ? (JSON.parse(raw) as CartItem[]) : [];
    const cleaned = filterLegacyMockCartItems(items);
    if (cleaned.length !== items.length) {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return [];
  }
};

const persist = (items: CartItem[]) => {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(items));
};

const initialState: CartState = {
  items: loadCart(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartItems: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
      persist(state.items);
    },
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existing = state.items.find(
        (item) =>
          item.productId === action.payload.productId &&
          item.variantId === action.payload.variantId,
      );
      if (existing) {
        existing.quantity += action.payload.quantity;
        if (action.payload.cartItemId) {
          existing.cartItemId = action.payload.cartItemId;
        }
      } else {
        state.items.push(action.payload);
      }
      persist(state.items);
    },
    updateQuantity: (
      state,
      action: PayloadAction<{
        productId: string;
        variantId?: string;
        quantity: number;
      }>,
    ) => {
      const item = state.items.find(
        (entry) =>
          entry.productId === action.payload.productId &&
          entry.variantId === action.payload.variantId,
      );
      if (!item) return;
      if (action.payload.quantity <= 0) {
        state.items = state.items.filter(
          (entry) =>
            !(
              entry.productId === action.payload.productId &&
              entry.variantId === action.payload.variantId
            ),
        );
      } else {
        item.quantity = action.payload.quantity;
      }
      persist(state.items);
    },
    removeFromCart: (
      state,
      action: PayloadAction<{ productId: string; variantId?: string }>,
    ) => {
      state.items = state.items.filter((item) => {
        if (item.productId !== action.payload.productId) return true;
        // No variant in the action → drop every line for this product.
        if (action.payload.variantId === undefined) return false;
        return item.variantId !== action.payload.variantId;
      });
      persist(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      persist(state.items);
    },
  },
});

export const { setCartItems, addToCart, updateQuantity, removeFromCart, clearCart } =
  cartSlice.actions;
export const cartReducer = cartSlice.reducer;
