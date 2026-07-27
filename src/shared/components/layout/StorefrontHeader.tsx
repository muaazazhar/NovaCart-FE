import { useMemo } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BellOutlined,
  HeartOutlined,
  MenuOutlined,
  SearchOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Avatar, Badge, Button, Drawer, Dropdown, Space } from 'antd';
import type { MenuProps } from 'antd';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { BrandLogo } from '@/brand';
import { logout } from '@/features/auth/slice/authSlice';
import { setMobileNavOpen } from '@/app/slices/uiSlice';
import { ROUTES, PERMISSIONS } from '@/shared/constants';
import { ThemeToggle } from '@/shared/components/ui/ThemeToggle';
import { getInitials } from '@/shared/utils/format';
import type { UserRole } from '@/shared/types';
import shared from './layout.module.scss';
import styles from './StorefrontHeader.module.scss';

const NAV_LINKS = [
  { label: 'Shop', to: ROUTES.products },
  { label: 'Categories', to: ROUTES.categories },
  { label: 'Brands', to: ROUTES.brands },
  { label: 'Collections', to: ROUTES.collections },
] as const;

function hasStaffAccess(role: UserRole): boolean {
  return (PERMISSIONS.manager as readonly UserRole[]).includes(role);
}

export function StorefrontHeader() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const cartCount = useAppSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const wishlistCount = useAppSelector((state) => state.wishlist.productIds.length);
  const mobileNavOpen = useAppSelector((state) => state.ui.mobileNavOpen);

  const userMenuItems: MenuProps['items'] = useMemo(() => {
    if (!isAuthenticated) {
      return [
        { key: 'login', label: 'Sign in', onClick: () => navigate(ROUTES.login) },
        { key: 'register', label: 'Create account', onClick: () => navigate(ROUTES.register) },
      ];
    }

    const items: MenuProps['items'] = [
      { key: 'profile', label: 'Profile', onClick: () => navigate(ROUTES.profile) },
      { key: 'orders', label: 'Orders', onClick: () => navigate(ROUTES.orders) },
    ];

    if (user && hasStaffAccess(user.role)) {
      items.push({
        key: 'admin',
        label: 'Admin dashboard',
        onClick: () => navigate(ROUTES.admin),
      });
    }

    items.push({ type: 'divider' });
    items.push({
      key: 'logout',
      label: 'Log out',
      danger: true,
      onClick: () => {
        dispatch(logout());
        navigate(ROUTES.home);
      },
    });

    return items;
  }, [dispatch, isAuthenticated, navigate, user]);

  const closeDrawer = () => dispatch(setMobileNavOpen(false));

  const renderNavLinks = (onNavigate?: () => void) =>
    NAV_LINKS.map((link) => (
      <NavLink
        key={link.to}
        to={link.to}
        className={({ isActive }) =>
          onNavigate
            ? `${shared.navLink} ${styles.drawerLink}${isActive ? ` ${shared.active}` : ''}`
            : `${shared.navLink}${isActive ? ` ${shared.active}` : ''}`
        }
        onClick={onNavigate}
      >
        {link.label}
      </NavLink>
    ));

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={ROUTES.home} className={styles.logo} aria-label="NovaCart home">
          <BrandLogo product="novacart" withWordmark size={28} />
        </Link>

        <nav className={styles.nav} aria-label="Primary">
          {renderNavLinks()}
        </nav>

        <div className={styles.actions}>
          <Button
            type="text"
            aria-label="Search"
            icon={<SearchOutlined />}
            onClick={() => navigate(ROUTES.search)}
          />

          <Badge count={wishlistCount} size="small" offset={[-2, 2]}>
            <Button
              type="text"
              aria-label="Wishlist"
              icon={<HeartOutlined />}
              onClick={() => navigate(ROUTES.wishlist)}
            />
          </Badge>

          <span className={styles.badgeWrap}>
            <Badge count={cartCount} size="small" offset={[-2, 2]}>
              <Button
                type="text"
                aria-label="Cart"
                icon={<ShoppingCartOutlined />}
                onClick={() => navigate(ROUTES.cart)}
              />
            </Badge>
          </span>

          {isAuthenticated && (
            <span className={styles.desktopOnly}>
              <Button
                type="text"
                aria-label="Notifications"
                icon={<BellOutlined />}
                onClick={() => navigate(ROUTES.notifications)}
              />
            </span>
          )}

          <ThemeToggle />

          <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
            {user ? (
              <Button type="text" aria-label="Account menu">
                <Space size={8}>
                  <Avatar size="small" src={user.avatar}>
                    {getInitials(user.firstName, user.lastName)}
                  </Avatar>
                </Space>
              </Button>
            ) : (
              <Button type="text" aria-label="Account menu" icon={<UserOutlined />} />
            )}
          </Dropdown>

          <Button
            type="text"
            className={styles.mobileMenuBtn}
            aria-label="Open menu"
            icon={<MenuOutlined />}
            onClick={() => dispatch(setMobileNavOpen(true))}
          />
        </div>
      </div>

      <Drawer
        title="Menu"
        placement="right"
        open={mobileNavOpen}
        onClose={closeDrawer}
        width={300}
      >
        <div className={styles.drawerNav}>{renderNavLinks(closeDrawer)}</div>
        <div className={styles.drawerActions}>
          {isAuthenticated && (
            <Button block icon={<BellOutlined />} onClick={() => { closeDrawer(); navigate(ROUTES.notifications); }}>
              Notifications
            </Button>
          )}
          {!isAuthenticated && (
            <>
              <Button type="primary" block onClick={() => { closeDrawer(); navigate(ROUTES.login); }}>
                Sign in
              </Button>
              <Button block onClick={() => { closeDrawer(); navigate(ROUTES.register); }}>
                Create account
              </Button>
            </>
          )}
        </div>
      </Drawer>
    </header>
  );
}
