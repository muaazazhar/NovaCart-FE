import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { env } from '@/shared/config/env';
import { STORAGE_KEYS } from '@/shared/constants';
import { handleMockRequest } from '@/mocks/handlers';

type AppBaseQuery = BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
>;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.apiBaseUrl,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem(STORAGE_KEYS.accessToken);
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    headers.set('Accept', 'application/json');
    return headers;
  },
});

const mockBaseQuery: AppBaseQuery = async (args) => {
  try {
    const normalized =
      typeof args === 'string'
        ? { url: args, method: 'GET' }
        : {
            url: args.url,
            method: args.method || 'GET',
            body: args.body,
          };

    const data = await handleMockRequest(normalized);
    return { data };
  } catch (error) {
    const err = error as { status?: number; data?: unknown };
    return {
      error: {
        status: err.status || 500,
        data: err.data || { message: 'Mock request failed' },
      },
    };
  }
};

const dynamicBaseQuery: AppBaseQuery = async (args, api, extraOptions) => {
  if (env.useMock) {
    return mockBaseQuery(args, api, extraOptions);
  }
  return rawBaseQuery(args, api, extraOptions);
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: dynamicBaseQuery,
  tagTypes: [
    'Product',
    'Category',
    'Brand',
    'Collection',
    'Order',
    'Cart',
    'Wishlist',
    'Coupon',
    'User',
    'Notification',
    'Analytics',
    'Dashboard',
    'Auth',
    'Assistant',
  ],
  endpoints: () => ({}),
});
