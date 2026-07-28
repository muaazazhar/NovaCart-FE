import { baseApi } from '@/app/api/baseApi';
import {
  normalizeDashboardStats,
  normalizeAnalyticsSummary,
  toApiCouponBody,
  unwrapBrand,
  unwrapBrands,
  unwrapCategories,
  unwrapCategory,
  unwrapCollection,
  unwrapCollections,
  unwrapCoupon,
  unwrapCoupons,
  unwrapNotification,
  unwrapNotifications,
  unwrapOrder,
  unwrapOrders,
  unwrapUser,
  unwrapUsers,
  unwrapValidateCoupon,
} from '@/shared/api/normalize';
import type {
  AnalyticsSummary,
  Brand,
  Category,
  Collection,
  Coupon,
  DashboardStats,
  NotificationItem,
  Order,
  PaginatedResponse,
  User,
} from '@/shared/types';

const withLimit = (path: string, limit = 100) => `${path}?limit=${limit}&page=1`;

export const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => withLimit('/categories'),
      transformResponse: unwrapCategories,
      providesTags: ['Category'],
    }),
    getCategory: builder.query<Category, string>({
      query: (slug) => `/categories/${slug}`,
      transformResponse: unwrapCategory,
      providesTags: ['Category'],
    }),
    getBrands: builder.query<Brand[], void>({
      query: () => withLimit('/brands'),
      transformResponse: unwrapBrands,
      providesTags: ['Brand'],
    }),
    getBrand: builder.query<Brand, string>({
      query: (slug) => `/brands/${slug}`,
      transformResponse: unwrapBrand,
      providesTags: ['Brand'],
    }),
    getCollections: builder.query<Collection[], void>({
      query: () => '/collections',
      transformResponse: unwrapCollections,
      providesTags: ['Collection'],
    }),
    getCollection: builder.query<Collection, string>({
      query: (slug) => `/collections/${slug}`,
      transformResponse: unwrapCollection,
      providesTags: ['Collection'],
    }),
  }),
});

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query<
      PaginatedResponse<Order>,
      { userId?: string; page?: number; pageSize?: number } | void
    >({
      query: (params) => {
        const search = new URLSearchParams();
        if (params?.userId) search.set('userId', params.userId);
        if (params?.page) search.set('page', String(params.page));
        if (params?.pageSize) {
          search.set('limit', String(params.pageSize));
          search.set('pageSize', String(params.pageSize));
        }
        const qs = search.toString();
        return `/orders${qs ? `?${qs}` : ''}`;
      },
      transformResponse: unwrapOrders,
      providesTags: ['Order'],
    }),
    getOrder: builder.query<Order, string>({
      query: (id) => `/orders/${id}`,
      transformResponse: unwrapOrder,
      providesTags: (_r, _e, id) => [{ type: 'Order', id }],
    }),
    createOrder: builder.mutation<
      Order,
      {
        shippingAddressId: string;
        billingAddressId: string;
        paymentMethod: 'CARD' | 'PAYPAL' | 'COD' | 'BANK_TRANSFER' | 'WALLET';
        couponCode?: string;
        notes?: string;
      }
    >({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      transformResponse: unwrapOrder,
      invalidatesTags: ['Order', 'Dashboard', 'Analytics', 'Cart'],
    }),
    updateOrder: builder.mutation<Order, { id: string; data: Partial<Order> }>({
      query: ({ id, data }) => ({
        url: `/orders/${id}${data.status ? '/status' : ''}`,
        method: 'PATCH',
        body: data.status
          ? { status: String(data.status).toUpperCase() }
          : data,
      }),
      transformResponse: unwrapOrder,
      invalidatesTags: ['Order', 'Dashboard'],
    }),
  }),
});

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query<DashboardStats, void>({
      query: () => '/dashboard/overview',
      transformResponse: normalizeDashboardStats,
      providesTags: ['Dashboard'],
    }),
    getAnalytics: builder.query<AnalyticsSummary, void>({
      query: () => '/dashboard/overview',
      transformResponse: normalizeAnalyticsSummary,
      providesTags: ['Analytics'],
    }),
    getUsers: builder.query<
      PaginatedResponse<User>,
      { page?: number; pageSize?: number } | void
    >({
      query: (params) => {
        const search = new URLSearchParams();
        if (params?.page) search.set('page', String(params.page));
        if (params?.pageSize) {
          search.set('limit', String(params.pageSize));
          search.set('pageSize', String(params.pageSize));
        }
        const qs = search.toString();
        return `/users${qs ? `?${qs}` : ''}`;
      },
      transformResponse: unwrapUsers,
      providesTags: ['User'],
    }),
    updateUser: builder.mutation<User, { id: string; data: Partial<User> }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapUser,
      invalidatesTags: ['User'],
    }),
    getCoupons: builder.query<Coupon[], void>({
      query: () => withLimit('/coupons'),
      transformResponse: unwrapCoupons,
      providesTags: ['Coupon'],
    }),
    validateCoupon: builder.mutation<
      { coupon: Coupon; discount: number },
      { code: string; subtotal: number }
    >({
      query: ({ code, subtotal }) => ({
        url: '/coupons/validate',
        method: 'POST',
        body: { code, orderAmount: subtotal },
      }),
      transformResponse: unwrapValidateCoupon,
    }),
    createCoupon: builder.mutation<Coupon, Omit<Coupon, 'id' | 'usedCount'>>({
      query: (body) => ({
        url: '/coupons',
        method: 'POST',
        body: toApiCouponBody(body),
      }),
      transformResponse: unwrapCoupon,
      invalidatesTags: ['Coupon', 'Dashboard'],
    }),
    updateCoupon: builder.mutation<
      Coupon,
      { id: string; data: Partial<Coupon> }
    >({
      query: ({ id, data }) => ({
        url: `/coupons/${id}`,
        method: 'PATCH',
        body: toApiCouponBody(data),
      }),
      transformResponse: unwrapCoupon,
      invalidatesTags: ['Coupon'],
    }),
    deleteCoupon: builder.mutation<Coupon, string>({
      query: (id) => ({ url: `/coupons/${id}`, method: 'DELETE' }),
      transformResponse: unwrapCoupon,
      invalidatesTags: ['Coupon', 'Dashboard'],
    }),
    getNotifications: builder.query<NotificationItem[], void>({
      query: () => withLimit('/notifications'),
      transformResponse: unwrapNotifications,
      providesTags: ['Notification'],
    }),
    markNotificationRead: builder.mutation<NotificationItem, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'PATCH',
      }),
      transformResponse: unwrapNotification,
      invalidatesTags: ['Notification', 'Dashboard'],
    }),
    markAllNotificationsRead: builder.mutation<NotificationItem[], void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
      transformResponse: unwrapNotifications,
      invalidatesTags: ['Notification', 'Dashboard'],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useGetBrandsQuery,
  useGetBrandQuery,
  useGetCollectionsQuery,
  useGetCollectionQuery,
} = catalogApi;

export const {
  useGetOrdersQuery,
  useGetOrderQuery,
  useCreateOrderMutation,
  useUpdateOrderMutation,
} = orderApi;

export const {
  useGetDashboardStatsQuery,
  useGetAnalyticsQuery,
  useGetUsersQuery,
  useUpdateUserMutation,
  useGetCouponsQuery,
  useValidateCouponMutation,
  useCreateCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = adminApi;
