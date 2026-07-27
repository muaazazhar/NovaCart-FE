import { configureStore } from '@reduxjs/toolkit';
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from 'react-redux';
import { baseApi } from '@/app/api/baseApi';
import { authReducer } from '@/features/auth/slice/authSlice';
import { cartReducer } from '@/features/cart/slice/cartSlice';
import { wishlistReducer } from '@/features/wishlist/slice/wishlistSlice';
import { assistantReducer } from '@/features/assistant/slice/assistantSlice';
import { uiReducer } from '@/app/slices/uiSlice';

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    assistant: assistantReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
  devTools: import.meta.env.DEV,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
