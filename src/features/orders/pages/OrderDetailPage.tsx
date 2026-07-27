import { Link, useParams } from 'react-router-dom';
import { Breadcrumb, Skeleton, Tag } from 'antd';
import dayjs from 'dayjs';
import { useAppSelector } from '@/app/store';
import { useGetOrderQuery } from '@/features/catalog/api/catalogApi';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import type { OrderStatus } from '@/shared/types';
import { formatCurrency } from '@/shared/utils/format';
import styles from './ordersPages.module.scss';

const statusColor: Record<OrderStatus, string> = {
  pending: 'gold',
  confirmed: 'blue',
  processing: 'cyan',
  shipped: 'geekblue',
  delivered: 'green',
  cancelled: 'red',
  refunded: 'orange',
};

export default function OrderDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const user = useAppSelector((state) => state.auth.user);

  const {
    data: order,
    isLoading,
    isError,
    refetch,
  } = useGetOrderQuery(id, { skip: !id });

  if (isError) {
    return (
      <div className="container section">
        <ErrorState
          title="Order not found"
          description="This order may not exist or you may not have access."
          onRetry={refetch}
        />
      </div>
    );
  }

  if (isLoading || !order) {
    return (
      <div className="container section">
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }

  if (user && order.userId !== user.id) {
    return (
      <div className="container section">
        <ErrorState
          title="Access denied"
          description="This order belongs to another account."
        />
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title={`Order ${order.orderNumber}`}
        description={`Order details for ${order.orderNumber}.`}
      />

      <div className="container section">
        <Breadcrumb
          items={[
            { title: <Link to={ROUTES.home}>Home</Link> },
            { title: <Link to={ROUTES.orders}>Orders</Link> },
            { title: order.orderNumber },
          ]}
          style={{ marginBottom: '1.5rem' }}
        />

        <header style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <h1 className="display-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.25rem)' }}>
              {order.orderNumber}
            </h1>
            <Tag color={statusColor[order.status]}>{order.status}</Tag>
          </div>
          <p className="text-muted" style={{ marginTop: '0.5rem' }}>
            Placed {dayjs(order.createdAt).format('MMMM D, YYYY · h:mm A')}
          </p>
        </header>

        <div className={styles.detailLayout}>
          <section>
            <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Items
            </h2>
            {order.items.map((item) => (
              <article key={`${item.productId}-${item.variantName ?? 'default'}`} className={styles.itemRow}>
                <LazyImage
                  src={item.productImage}
                  alt=""
                  className={styles.itemImage}
                  wrapperClassName={styles.itemImage}
                  fit="cover"
                />
                <div>
                  <p style={{ fontWeight: 700 }}>{item.productName}</p>
                  {item.variantName ? (
                    <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                      {item.variantName}
                    </p>
                  ) : null}
                  <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                    Qty {item.quantity} · {formatCurrency(item.unitPrice)} each
                  </p>
                </div>
                <strong>{formatCurrency(item.lineTotal)}</strong>
              </article>
            ))}
          </section>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className={`${styles.summary} glass`}>
              <h2 style={{ fontSize: '1.0625rem', fontWeight: 700 }}>Summary</h2>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discount > 0 ? (
                <div className={styles.summaryRow}>
                  <span>Discount</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              ) : null}
              <div className={styles.summaryRow}>
                <span>Shipping</span>
                <span>{formatCurrency(order.shipping)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Tax</span>
                <span>{formatCurrency(order.tax)}</span>
              </div>
              <div className={styles.summaryTotal}>
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
              {order.couponCode ? (
                <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                  Coupon: {order.couponCode}
                </p>
              ) : null}
              <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                Paid via {order.paymentMethod}
              </p>
            </div>

            <div>
              <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                Shipping address
              </h2>
              <address className={styles.addressBlock}>
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? (
                  <>
                    <br />
                    {order.shippingAddress.line2}
                  </>
                ) : null}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
                <br />
                {order.shippingAddress.country}
              </address>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
