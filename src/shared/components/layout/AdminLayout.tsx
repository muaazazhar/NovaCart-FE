import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppstoreOutlined,
  BarChartOutlined,
  DashboardOutlined,
  GiftOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  ShoppingOutlined,
  TagsOutlined,
  TeamOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { Avatar, Button, Grid, Layout, Menu, Space } from 'antd';
import type { MenuProps } from 'antd';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { BrandLogo } from '@/brand';
import { logout } from '@/features/auth/slice/authSlice';
import { ROUTES, PERMISSIONS } from '@/shared/constants';
import { ThemeToggle } from '@/shared/components/ui/ThemeToggle';
import { getInitials } from '@/shared/utils/format';
import type { ReactNode } from 'react';
import type { UserRole } from '@/shared/types';
import styles from './AdminLayout.module.scss';

const { Header, Sider, Content } = Layout;

type AdminMenuKey =
  | 'dashboard'
  | 'analytics'
  | 'products'
  | 'categories'
  | 'brands'
  | 'orders'
  | 'users'
  | 'coupons'
  | 'settings';

const MENU_ITEMS: Array<{
  key: AdminMenuKey;
  label: string;
  icon: ReactNode;
  path: string;
  roles: readonly UserRole[];
}> = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: <DashboardOutlined />,
    path: ROUTES.admin,
    roles: PERMISSIONS.manager,
  },
  {
    key: 'analytics',
    label: 'Analytics',
    icon: <BarChartOutlined />,
    path: ROUTES.adminAnalytics,
    roles: PERMISSIONS.manager,
  },
  {
    key: 'products',
    label: 'Products',
    icon: <ShoppingOutlined />,
    path: ROUTES.adminProducts,
    roles: PERMISSIONS.manager,
  },
  {
    key: 'categories',
    label: 'Categories',
    icon: <AppstoreOutlined />,
    path: ROUTES.adminCategories,
    roles: PERMISSIONS.manager,
  },
  {
    key: 'brands',
    label: 'Brands',
    icon: <TagsOutlined />,
    path: ROUTES.adminBrands,
    roles: PERMISSIONS.manager,
  },
  {
    key: 'orders',
    label: 'Orders',
    icon: <UnorderedListOutlined />,
    path: ROUTES.adminOrders,
    roles: PERMISSIONS.manager,
  },
  {
    key: 'users',
    label: 'Users',
    icon: <TeamOutlined />,
    path: ROUTES.adminUsers,
    roles: PERMISSIONS.admin,
  },
  {
    key: 'coupons',
    label: 'Coupons',
    icon: <GiftOutlined />,
    path: ROUTES.adminCoupons,
    roles: PERMISSIONS.manager,
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: <SettingOutlined />,
    path: ROUTES.adminSettings,
    roles: PERMISSIONS.admin,
  },
];

function resolveSelectedKey(pathname: string): AdminMenuKey {
  if (pathname.startsWith(ROUTES.adminAnalytics)) return 'analytics';
  if (pathname.startsWith(ROUTES.adminCategories)) return 'categories';
  if (pathname.startsWith(ROUTES.adminBrands)) return 'brands';
  if (pathname.startsWith(ROUTES.adminProducts)) return 'products';
  if (pathname.startsWith(ROUTES.adminOrders)) return 'orders';
  if (pathname.startsWith(ROUTES.adminUsers)) return 'users';
  if (pathname.startsWith(ROUTES.adminCoupons)) return 'coupons';
  if (pathname.startsWith(ROUTES.adminSettings)) return 'settings';
  return 'dashboard';
}

export function AdminLayout() {
  const screens = Grid.useBreakpoint();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [collapsed, setCollapsed] = useState(false);
  const isMobile = !screens.lg;

  const menuItems: MenuProps['items'] = useMemo(() => {
    if (!user) return [];

    return MENU_ITEMS.filter((item) =>
      (item.roles as readonly UserRole[]).includes(user.role),
    ).map((item) => ({
      key: item.key,
      icon: item.icon,
      label: item.label,
    }));
  }, [user]);

  const selectedKey = resolveSelectedKey(location.pathname);

  const onMenuClick: MenuProps['onClick'] = ({ key }) => {
    const item = MENU_ITEMS.find((entry) => entry.key === key);
    if (item) {
      navigate(item.path);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate(ROUTES.home);
  };

  return (
    <Layout className={styles.shell}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth={isMobile ? 0 : 80}
        trigger={isMobile ? null : undefined}
        width={240}
      >
        <div className={styles.brand}>
          <Link to={ROUTES.admin} style={{ color: 'inherit', textDecoration: 'none' }}>
            <BrandLogo
              product="novacart"
              withWordmark={!collapsed}
              size={32}
              color="#F8FAFC"
            />
          </Link>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={onMenuClick}
        />
      </Sider>

      <Layout>
        <Header style={{ paddingInline: '1rem' }}>
          <div className={styles.headerInner}>
            <div className={styles.headerLeft}>
              {isMobile && (
                <Button
                  type="text"
                  aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                  onClick={() => setCollapsed((value) => !value)}
                />
              )}
              <Link to={ROUTES.home} className={styles.storefrontLink}>
                ← Back to storefront
              </Link>
            </div>

            <div className={styles.headerRight}>
              <ThemeToggle />
              {user && (
                <Space size={10}>
                  <Avatar size="small" src={user.avatar}>
                    {getInitials(user.firstName, user.lastName)}
                  </Avatar>
                  <span className={styles.userName}>
                    {user.firstName} {user.lastName}
                  </span>
                  <Button size="small" onClick={handleLogout}>
                    Log out
                  </Button>
                </Space>
              )}
            </div>
          </div>
        </Header>

        <Content className={styles.content}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
