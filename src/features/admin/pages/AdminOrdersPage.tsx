import { useCallback, useMemo, useState } from 'react';
import { Select, Skeleton, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { UnorderedListOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  useGetOrdersQuery,
  useUpdateOrderMutation,
} from '@/features/catalog/api/catalogApi';
import { getApiErrorMessage } from '@/features/admin/utils/getApiErrorMessage';
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_OPTIONS,
} from '@/features/admin/utils/orderStatus';
import { notify } from '@/shared/components/feedback/notify';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import type { Order, OrderStatus } from '@/shared/types';
import { formatCurrency } from '@/shared/utils/format';
import styles from './adminPages.module.scss';

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetOrdersQuery({ page, pageSize: 15 });

  const [updateOrder] = useUpdateOrderMutation();

  const filteredOrders = useMemo(() => {
    if (!data?.data) return [];
    if (statusFilter === 'all') return data.data;
    return data.data.filter((order) => order.status === statusFilter);
  }, [data?.data, statusFilter]);

  const handleStatusChange = useCallback(
    async (orderId: string, status: OrderStatus) => {
      try {
        await updateOrder({ id: orderId, data: { status } }).unwrap();
        notify.success('Order status updated');
      } catch (error) {
        notify.error(getApiErrorMessage(error));
      }
    },
    [updateOrder],
  );

  const columns: ColumnsType<Order> = useMemo(
    () => [
      {
        title: 'Order',
        dataIndex: 'orderNumber',
        key: 'orderNumber',
        render: (value: string) => (
          <span style={{ fontWeight: 600 }}>{value}</span>
        ),
      },
      {
        title: 'Customer',
        dataIndex: 'userId',
        key: 'userId',
        render: (value: string) => value.replace('user-', 'User #'),
      },
      {
        title: 'Items',
        key: 'items',
        render: (_, record) => `${record.items.length} item(s)`,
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
        render: (status: OrderStatus, record) => (
          <Select<OrderStatus>
            value={status}
            size="small"
            style={{ minWidth: 130 }}
            options={ORDER_STATUS_OPTIONS}
            onChange={(nextStatus) =>
              void handleStatusChange(record.id, nextStatus)
            }
            optionRender={(option) => (
              <Tag color={ORDER_STATUS_COLORS[option.value as OrderStatus]}>
                {option.label}
              </Tag>
            )}
          />
        ),
      },
      {
        title: 'Placed',
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (value: string) => dayjs(value).format('MMM D, YYYY'),
      },
    ],
    [handleStatusChange],
  );

  if (isError && !isLoading) {
    return (
      <>
        <PageMeta title="Orders" description="Manage NovaCart customer orders." />
        <ErrorState onRetry={() => void refetch()} />
      </>
    );
  }

  return (
    <>
      <PageMeta title="Orders" description="Manage NovaCart customer orders." />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <PageHeader
          eyebrow="Fulfillment"
          title="Orders"
          description="Review order history and update fulfillment status inline."
        />

        <section className={styles.section}>
          <div className={styles.toolbar}>
            <div className={styles.toolbarFilters}>
              <Select<OrderStatus | 'all'>
                value={statusFilter}
                style={{ minWidth: 180 }}
                onChange={setStatusFilter}
                options={[
                  { value: 'all', label: 'All statuses' },
                  ...ORDER_STATUS_OPTIONS,
                ]}
              />
            </div>
          </div>

          {isLoading ? (
            <Skeleton active paragraph={{ rows: 8 }} />
          ) : filteredOrders.length ? (
            <Table<Order>
              columns={columns}
              dataSource={filteredOrders}
              rowKey="id"
              loading={isFetching}
              pagination={{
                current: page,
                pageSize: data?.pageSize ?? 15,
                total: statusFilter === 'all' ? data?.total : filteredOrders.length,
                showSizeChanger: false,
                onChange: (nextPage) => setPage(nextPage),
              }}
            />
          ) : (
            <EmptyState
              icon={<UnorderedListOutlined />}
              title="No orders match this filter"
              description="Try selecting a different status or check back later."
            />
          )}
        </section>
      </motion.div>
    </>
  );
}
