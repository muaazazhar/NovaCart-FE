import { lazy, Suspense } from 'react';
import { Navigate, useRoutes } from 'react-router-dom';
import { LoadingLogo } from '@/brand';
import { StorefrontLayout } from '@/shared/components/layout/StorefrontLayout';
import { AuthLayout } from '@/shared/components/layout/AuthLayout';
import { AdminLayout } from '@/shared/components/layout/AdminLayout';
import { ProtectedRoute } from '@/shared/components/layout/ProtectedRoute';

const HomePage = lazy(() => import('@/features/home/pages/HomePage'));
const ProductsPage = lazy(() => import('@/features/catalog/pages/ProductsPage'));
const ProductDetailPage = lazy(
  () => import('@/features/product/pages/ProductDetailPage'),
);
const CategoriesPage = lazy(
  () => import('@/features/categories/pages/CategoriesPage'),
);
const CategoryDetailPage = lazy(
  () => import('@/features/categories/pages/CategoryDetailPage'),
);
const BrandsPage = lazy(() => import('@/features/brands/pages/BrandsPage'));
const BrandDetailPage = lazy(
  () => import('@/features/brands/pages/BrandDetailPage'),
);
const CollectionsPage = lazy(
  () => import('@/features/collections/pages/CollectionsPage'),
);
const CollectionDetailPage = lazy(
  () => import('@/features/collections/pages/CollectionDetailPage'),
);
const SearchPage = lazy(() => import('@/features/search/pages/SearchPage'));
const CartPage = lazy(() => import('@/features/cart/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/features/checkout/pages/CheckoutPage'));
const WishlistPage = lazy(() => import('@/features/wishlist/pages/WishlistPage'));
const ProfilePage = lazy(() => import('@/features/profile/pages/ProfilePage'));
const OrdersPage = lazy(() => import('@/features/orders/pages/OrdersPage'));
const OrderDetailPage = lazy(
  () => import('@/features/orders/pages/OrderDetailPage'),
);
const NotificationsPage = lazy(
  () => import('@/features/notifications/pages/NotificationsPage'),
);
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const ForgotPasswordPage = lazy(
  () => import('@/features/auth/pages/ForgotPasswordPage'),
);
const ResetPasswordPage = lazy(
  () => import('@/features/auth/pages/ResetPasswordPage'),
);
const VerifyEmailPendingPage = lazy(
  () => import('@/features/auth/pages/VerifyEmailPendingPage'),
);
const VerifyEmailConfirmPage = lazy(
  () => import('@/features/auth/pages/VerifyEmailConfirmPage'),
);
const AdminDashboardPage = lazy(
  () => import('@/features/admin/pages/AdminDashboardPage'),
);
const AnalyticsPage = lazy(() => import('@/features/admin/pages/AnalyticsPage'));
const AdminProductsPage = lazy(
  () => import('@/features/admin/pages/AdminProductsPage'),
);
const AdminCategoriesPage = lazy(
  () => import('@/features/admin/pages/AdminCategoriesPage'),
);
const AdminBrandsPage = lazy(
  () => import('@/features/admin/pages/AdminBrandsPage'),
);
const AdminOrdersPage = lazy(
  () => import('@/features/admin/pages/AdminOrdersPage'),
);
const AdminUsersPage = lazy(() => import('@/features/admin/pages/AdminUsersPage'));
const AdminCouponsPage = lazy(
  () => import('@/features/admin/pages/AdminCouponsPage'),
);
const AdminSettingsPage = lazy(
  () => import('@/features/admin/pages/AdminSettingsPage'),
);
const BrandKitPage = lazy(() => import('@/features/brand/pages/BrandKitPage'));
const NotFoundPage = lazy(
  () => import('@/shared/components/feedback/NotFoundPage'),
);

const RouteFallback = () => <LoadingLogo product="novacart" fullscreen />;

export function AppRouter() {
  const element = useRoutes([
    {
      element: <StorefrontLayout />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'products', element: <ProductsPage /> },
        { path: 'products/:slug', element: <ProductDetailPage /> },
        { path: 'categories', element: <CategoriesPage /> },
        { path: 'categories/:slug', element: <CategoryDetailPage /> },
        { path: 'brands', element: <BrandsPage /> },
        { path: 'brands/:slug', element: <BrandDetailPage /> },
        { path: 'collections', element: <CollectionsPage /> },
        { path: 'collections/:slug', element: <CollectionDetailPage /> },
        { path: 'search', element: <SearchPage /> },
        { path: 'cart', element: <CartPage /> },
        { path: 'wishlist', element: <WishlistPage /> },
        { path: 'brand-kit', element: <BrandKitPage /> },
        {
          element: <ProtectedRoute />,
          children: [
            { path: 'checkout', element: <CheckoutPage /> },
            { path: 'account', element: <ProfilePage /> },
            { path: 'account/orders', element: <OrdersPage /> },
            { path: 'account/orders/:id', element: <OrderDetailPage /> },
            { path: 'account/notifications', element: <NotificationsPage /> },
          ],
        },
      ],
    },
    {
      element: <AuthLayout />,
      children: [
        { path: 'login', element: <LoginPage /> },
        { path: 'register', element: <RegisterPage /> },
        { path: 'forgot-password', element: <ForgotPasswordPage /> },
        { path: 'reset-password', element: <ResetPasswordPage /> },
        { path: 'verify-email', element: <VerifyEmailPendingPage /> },
        { path: 'verify-email/confirm', element: <VerifyEmailConfirmPage /> },
      ],
    },
    {
      element: <ProtectedRoute roles={['admin', 'manager']} />,
      children: [
        {
          path: 'admin',
          element: <AdminLayout />,
          children: [
            { index: true, element: <AdminDashboardPage /> },
            { path: 'dashboard', element: <Navigate to="/admin" replace /> },
            { path: 'analytics', element: <AnalyticsPage /> },
            { path: 'products', element: <AdminProductsPage /> },
            { path: 'categories', element: <AdminCategoriesPage /> },
            { path: 'brands', element: <AdminBrandsPage /> },
            { path: 'orders', element: <AdminOrdersPage /> },
            { path: 'users', element: <AdminUsersPage /> },
            { path: 'coupons', element: <AdminCouponsPage /> },
            { path: 'settings', element: <AdminSettingsPage /> },
          ],
        },
      ],
    },
    { path: '404', element: <NotFoundPage /> },
    { path: '*', element: <Navigate to="/404" replace /> },
  ]);

  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>;
}
