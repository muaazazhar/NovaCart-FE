import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { STORAGE_KEYS } from '@/shared/constants';
import { filterLegacyMockProductIds } from '@/shared/utils/legacyIds';

interface WishlistState {
  productIds: string[];
}

const loadWishlist = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.wishlist);
    const ids = raw ? (JSON.parse(raw) as string[]) : [];
    const cleaned = filterLegacyMockProductIds(ids);
    if (cleaned.length !== ids.length) {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return [];
  }
};

const persist = (productIds: string[]) => {
  localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(productIds));
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { productIds: loadWishlist() } as WishlistState,
  reducers: {
    toggleWishlist: (state, action: PayloadAction<string>) => {
      if (state.productIds.includes(action.payload)) {
        state.productIds = state.productIds.filter((id) => id !== action.payload);
      } else {
        state.productIds.push(action.payload);
      }
      persist(state.productIds);
    },
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      state.productIds = state.productIds.filter((id) => id !== action.payload);
      persist(state.productIds);
    },
    clearWishlist: (state) => {
      state.productIds = [];
      persist(state.productIds);
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } =
  wishlistSlice.actions;
export const wishlistReducer = wishlistSlice.reducer;
