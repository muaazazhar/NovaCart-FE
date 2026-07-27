import { Link } from 'react-router-dom';
import { Button, Pagination, Skeleton, Tag } from 'antd';
import { ShoppingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useAppSelector } from '@/app/store';
import { useGetOrdersQuery } from '@/features/catalog/api/catalogApi';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import type { OrderStatus } from '@/shared/types';
import { formatCurrency } from '@/shared/utils/format';
import styles from './ordersPages.module.scss';
import { useState } from 'react';

const statusColor: Record<OrderStatus, string> = {
  pending: 'gold',
  confirmed: 'blue',
  processing: 'cyan',
  shipped: 'geekblue',
  delivered: 'green',
  cancelled: 'red',
  refunded: 'orange',
};

export default function OrdersPage() {
  const user = useAppSelector((state) => state.auth.user);
  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useGetOrdersQuery(
    { userId: user?.id, page, pageSize: 10 },
    { skip: !user?.id },
  );

  return (
    <>
      <PageMeta title="Orders" description="View your NovaCart order history." />

      <div className="container section">
        <PageHeader
          title="Your orders"
          description="Track purchases, delivery status, and receipts."
        />

        {isError ? (
          <ErrorState onRetry={refetch} />
        ) : isLoading ? (
          <div className={styles.list}>
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={`order-skeleton-${index}`} active paragraph={{ rows: 2 }} />
            ))}
          </div>
        ) : !data?.data.length ? (
          <EmptyState
            icon={<ShoppingOutlined />}
            title="No orders yet"
            description="When you place an order, it will appear here."
            ctaLabel="Start shopping"
            ctaHref={ROUTES.products}
          />
        ) : (
          <>
            <div className={styles.list}>
              {data.data.map((order) => (
                <article key={order.id} className={styles.orderCard}>
                  <div className={styles.orderMeta}>
                    <span className={styles.orderNumber}>{order.orderNumber}</span>
                    <span className={styles.orderDate}>
                      {dayjs(order.createdAt).format('MMM D, YYYY · h:mm A')}
                    </span>
                    <span className="text-muted" style={{ fontSize: '0.875rem' }}>
                      {order.items.length} item{order.items.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className={styles.orderTotals}>
                    <Tag color={statusColor[order.status]}>{order.status}</Tag>
                    <strong>{formatCurrency(order.total)}</strong>
                    <Link to={ROUTES.orderDetail(order.id)}>
                      <Button type="primary">View details</Button>
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {data.totalPages > 1 ? (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                <Pagination
                  current={data.page}
                  total={data.total}
                  pageSize={data.pageSize}
                  showSizeChanger={false}
                  onChange={setPage}
                />
              </div>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
