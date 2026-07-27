import { Link } from 'react-router-dom';
import {
  BarChartOutlined,
  GiftOutlined,
  InboxOutlined,
  ShoppingOutlined,
  TeamOutlined,
  UnorderedListOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Skeleton, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  useGetDashboardStatsQuery,
  useGetOrdersQuery,
} from '@/features/catalog/api/catalogApi';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { StatCard } from '@/shared/components/ui/StatCard';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import type { Order } from '@/shared/types';
import {
  formatCurrency,
  formatNumber,
} from '@/shared/utils/format';
import { ORDER_STATUS_COLORS } from '@/features/admin/utils/orderStatus';
import styles from './adminPages.module.scss';

const LOW_STOCK_THRESHOLD = 25;

const QUICK_LINKS = [
  {
    label: 'Products',
    path: ROUTES.adminProducts,
    icon: <ShoppingOutlined />,
  },
  {
    label: 'Orders',
    path: ROUTES.adminOrders,
    icon: <UnorderedListOutlined />,
  },
  {
    label: 'Analytics',
    path: ROUTES.adminAnalytics,
    icon: <BarChartOutlined />,
  },
  {
    label: 'Coupons',
    path: ROUTES.adminCoupons,
    icon: <GiftOutlined />,
  },
  {
    label: 'Users',
    path: ROUTES.adminUsers,
    icon: <TeamOutlined />,
  },
] as const;

export default function AdminDashboardPage() {
  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
  } = useGetDashboardStatsQuery();
  const {
    data: ordersData,
    isLoading: ordersLoading,
    isError: ordersError,
    refetch: refetchOrders,
  } = useGetOrdersQuery({ page: 1, pageSize: 5 });
  const {
    data: productsData,
    isLoading: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useGetProductsQuery({ page: 1, pageSize: 100 });

  const isLoading = statsLoading || ordersLoading || productsLoading;
  const hasError = statsError || ordersError || productsError;

  const lowStockProducts =
    productsData?.data
      .filter((product) => product.stock < LOW_STOCK_THRESHOLD)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 6) ?? [];

  const orderColumns: ColumnsType<Order> = [
    {
      title: 'Order',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
      render: (value: string) => (
        <Link to={ROUTES.adminOrders}>{value}</Link>
      ),
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      render: (value: number) => formatCurrency(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: Order['status']) => (
        <Tag color={ORDER_STATUS_COLORS[status]}>{status}</Tag>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (value: string) => dayjs(value).format('MMM D, h:mm A'),
    },
  ];

  const handleRetry = () => {
    void refetchStats();
    void refetchOrders();
    void refetchProducts();
  };

  if (hasError && !isLoading) {
    return (
      <>
        <PageMeta
          title="Dashboard"
          description="NovaCart admin dashboard overview."
        />
        <ErrorState onRetry={handleRetry} />
      </>
    );
  }

  return (
    <>
      <PageMeta
        title="Dashboard"
        description="NovaCart admin dashboard overview."
      />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <PageHeader
          eyebrow="Overview"
          title="Dashboard"
          description="Monitor store performance, recent orders, and inventory alerts at a glance."
        />

        {statsLoading ? (
          <div className="stats-grid">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton.Input
                key={index}
                active
                block
                style={{ height: 120, borderRadius: 18 }}
              />
            ))}
          </div>
        ) : stats ? (
          <div className="stats-grid">
            <StatCard
              label="Total revenue"
              value={formatCurrency(stats.totalRevenue)}
              change={0}
              icon={<BarChartOutlined />}
            />
            <StatCard
              label="Total orders"
              value={formatNumber(stats.totalOrders)}
              change={0}
              icon={<UnorderedListOutlined />}
            />
            <StatCard
              label="Customers"
              value={formatNumber(stats.totalCustomers)}
              change={0}
              icon={<TeamOutlined />}
            />
            <StatCard
              label="Products"
              value={formatNumber(stats.totalProducts)}
              change={0}
              icon={<ShoppingOutlined />}
            />
            <StatCard
              label="Pending orders"
              value={formatNumber(stats.pendingOrders)}
              change={0}
              icon={<InboxOutlined />}
            />
            <StatCard
              label="Low stock items"
              value={formatNumber(stats.lowStockProducts)}
              change={0}
              icon={<WarningOutlined />}
            />
          </div>
        ) : null}

        <div className={styles.twoCol}>
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Recent orders</h2>
                <p className={styles.sectionSubtitle}>Latest five transactions</p>
              </div>
              <Link to={ROUTES.adminOrders}>View all</Link>
            </div>

            {ordersLoading ? (
              <Skeleton active paragraph={{ rows: 4 }} />
            ) : ordersData?.data.length ? (
              <Table<Order>
                className={styles.compactTable}
                columns={orderColumns}
                dataSource={ordersData.data}
                rowKey="id"
                pagination={false}
                size="small"
              />
            ) : (
              <EmptyState
                icon={<UnorderedListOutlined />}
                title="No orders yet"
                description="Orders will appear here once customers start checking out."
              />
            )}
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Low stock alert</h2>
                <p className={styles.sectionSubtitle}>
                  Products below {LOW_STOCK_THRESHOLD} units
                </p>
              </div>
              <Link to={ROUTES.adminProducts}>Manage inventory</Link>
            </div>

            {productsLoading ? (
              <Skeleton active paragraph={{ rows: 4 }} />
            ) : lowStockProducts.length ? (
              <div className={styles.lowStockList}>
                {lowStockProducts.map((product) => (
                  <div key={product.id} className={styles.lowStockItem}>
                    <span className={styles.lowStockName}>{product.name}</span>
                    <span className={styles.lowStockMeta}>
                      {product.stock} left · {formatCurrency(product.price)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<ShoppingOutlined />}
                title="Stock levels healthy"
                description="No products are below the low stock threshold."
              />
            )}
          </section>
        </div>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Quick links</h2>
              <p className={styles.sectionSubtitle}>Jump to common admin tasks</p>
            </div>
          </div>
          <div className={styles.quickLinks}>
            {QUICK_LINKS.map((link) => (
              <Link key={link.path} to={link.path} className={styles.quickLink}>
                <span className={styles.quickLinkIcon}>{link.icon}</span>
                <span className={styles.quickLinkLabel}>{link.label}</span>
              </Link>
            ))}
          </div>
        </section>
      </motion.div>
    </>
  );
}
