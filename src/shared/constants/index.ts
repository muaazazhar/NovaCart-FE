import type { ProductFilters } from '@/shared/types';

export const STORAGE_KEYS = {
  accessToken: 'novacart.accessToken',
  refreshToken: 'novacart.refreshToken',
  user: 'novacart.user',
  theme: 'novacart.theme',
  cart: 'novacart.cart',
  wishlist: 'novacart.wishlist',
} as const;

export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  verifyEmail: '/verify-email',
  verifyEmailConfirm: '/verify-email/confirm',
  products: '/products',
  productDetail: (slug: string) => `/products/${slug}`,
  categories: '/categories',
  categoryDetail: (slug: string) => `/categories/${slug}`,
  brands: '/brands',
  brandDetail: (slug: string) => `/brands/${slug}`,
  collections: '/collections',
  collectionDetail: (slug: string) => `/collections/${slug}`,
  search: '/search',
  cart: '/cart',
  checkout: '/checkout',
  wishlist: '/wishlist',
  profile: '/account',
  orders: '/account/orders',
  orderDetail: (id: string) => `/account/orders/${id}`,
  notifications: '/account/notifications',
  admin: '/admin',
  adminDashboard: '/admin/dashboard',
  adminAnalytics: '/admin/analytics',
  adminProducts: '/admin/products',
  adminCategories: '/admin/categories',
  adminBrands: '/admin/brands',
  adminOrders: '/admin/orders',
  adminUsers: '/admin/users',
  adminCoupons: '/admin/coupons',
  adminSettings: '/admin/settings',
  notFound: '/404',
} as const;

export const DEFAULT_PRODUCT_FILTERS: Required<
  Pick<ProductFilters, 'page' | 'pageSize' | 'sort'>
> = {
  page: 1,
  pageSize: 12,
  sort: 'featured',
};

export const PERMISSIONS = {
  admin: ['admin'],
  manager: ['admin', 'manager'],
  customer: ['customer', 'admin', 'manager'],
} as const;
