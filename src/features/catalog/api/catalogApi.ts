import { baseApi } from '@/app/api/baseApi';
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

export const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),
    getCategory: builder.query<Category, string>({
      query: (slug) => `/categories/${slug}`,
      providesTags: ['Category'],
    }),
    getBrands: builder.query<Brand[], void>({
      query: () => '/brands',
      providesTags: ['Brand'],
    }),
    getBrand: builder.query<Brand, string>({
      query: (slug) => `/brands/${slug}`,
      providesTags: ['Brand'],
    }),
    getCollections: builder.query<Collection[], void>({
      query: () => '/collections',
      providesTags: ['Collection'],
    }),
    getCollection: builder.query<Collection, string>({
      query: (slug) => `/collections/${slug}`,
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
        if (params?.pageSize) search.set('pageSize', String(params.pageSize));
        const qs = search.toString();
        return `/orders${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Order'],
    }),
    getOrder: builder.query<Order, string>({
      query: (id) => `/orders/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Order', id }],
    }),
    createOrder: builder.mutation<
      Order,
      Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>
    >({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Order', 'Dashboard', 'Analytics'],
    }),
    updateOrder: builder.mutation<Order, { id: string; data: Partial<Order> }>({
      query: ({ id, data }) => ({
        url: `/orders/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Order', 'Dashboard'],
    }),
  }),
});

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query<DashboardStats, void>({
      query: () => '/dashboard/stats',
      providesTags: ['Dashboard'],
    }),
    getAnalytics: builder.query<AnalyticsSummary, void>({
      query: () => '/analytics/summary',
      providesTags: ['Analytics'],
    }),
    getUsers: builder.query<
      PaginatedResponse<User>,
      { page?: number; pageSize?: number } | void
    >({
      query: (params) => {
        const search = new URLSearchParams();
        if (params?.page) search.set('page', String(params.page));
        if (params?.pageSize) search.set('pageSize', String(params.pageSize));
        const qs = search.toString();
        return `/users${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['User'],
    }),
    updateUser: builder.mutation<User, { id: string; data: Partial<User> }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
    getCoupons: builder.query<Coupon[], void>({
      query: () => '/coupons',
      providesTags: ['Coupon'],
    }),
    validateCoupon: builder.mutation<
      { coupon: Coupon; discount: number },
      { code: string; subtotal: number }
    >({
      query: (body) => ({ url: '/coupons/validate', method: 'POST', body }),
    }),
    createCoupon: builder.mutation<Coupon, Omit<Coupon, 'id' | 'usedCount'>>({
      query: (body) => ({ url: '/coupons', method: 'POST', body }),
      invalidatesTags: ['Coupon', 'Dashboard'],
    }),
    updateCoupon: builder.mutation<
      Coupon,
      { id: string; data: Partial<Coupon> }
    >({
      query: ({ id, data }) => ({
        url: `/coupons/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Coupon'],
    }),
    deleteCoupon: builder.mutation<Coupon, string>({
      query: (id) => ({ url: `/coupons/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Coupon', 'Dashboard'],
    }),
    getNotifications: builder.query<NotificationItem[], void>({
      query: () => '/notifications',
      providesTags: ['Notification'],
    }),
    markNotificationRead: builder.mutation<NotificationItem, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'POST',
      }),
      invalidatesTags: ['Notification', 'Dashboard'],
    }),
    markAllNotificationsRead: builder.mutation<NotificationItem[], void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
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
