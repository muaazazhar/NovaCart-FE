import { Link } from 'react-router-dom';
import { Button, InputNumber, Skeleton } from 'antd';
import { DeleteOutlined, ShoppingOutlined } from '@ant-design/icons';
import { useCartActions } from '@/features/cart/hooks/useCartActions';
import { useCartLines } from '@/shared/hooks/useCartLines';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { PriceTag } from '@/shared/components/ui/PriceTag';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { notify } from '@/shared/components/feedback/notify';
import { ROUTES } from '@/shared/constants';
import { formatCurrency } from '@/shared/utils/format';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';
import styles from './cartPage.module.scss';

const SHIPPING_THRESHOLD = 100;
const SHIPPING_FLAT = 12;
const TAX_RATE = 0.08;

export default function CartPage() {
  const { setQuantity, removeItem } = useCartActions();
  const { lines, subtotal, itemCount, isLoading } = useCartLines();

  const shipping = subtotal >= SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FLAT;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + shipping + tax;

  const handleQuantity = async (
    productId: string,
    variantId: string | undefined,
    quantity: number,
  ) => {
    try {
      await setQuantity({ productId, variantId, quantity });
    } catch (error) {
      notify.error(getApiErrorMessage(error));
    }
  };

  const handleRemove = async (productId: string, variantId?: string) => {
    try {
      await removeItem({ productId, variantId });
    } catch (error) {
      notify.error(getApiErrorMessage(error));
    }
  };

  if (!isLoading && lines.length === 0) {
    return (
      <>
        <PageMeta title="Cart" description="Review items in your NovaCart bag." />
        <div className="container section">
          <PageHeader title="Your cart" />
          <EmptyState
            icon={<ShoppingOutlined />}
            title="Your cart is empty"
            description="Browse the shop and add pieces you want to keep around."
            ctaLabel="Start shopping"
            ctaHref={ROUTES.products}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta title="Cart" description="Review items in your NovaCart bag." />

      <div className="container section">
        <PageHeader
          title="Your cart"
          description={`${itemCount} item${itemCount === 1 ? '' : 's'} ready for checkout.`}
        />

        <div className={styles.layout}>
          <div className={styles.cartList}>
            {isLoading
              ? Array.from({ length: 3 }, (_, index) => (
                  <div key={`cart-skeleton-${index}`} className={styles.lineItem}>
                    <Skeleton.Image active style={{ width: 96, height: 112 }} />
                    <Skeleton active paragraph={{ rows: 2 }} />
                  </div>
                ))
              : lines.map((line) => (
                  <article key={`${line.productId}-${line.variantId ?? 'default'}`} className={styles.lineItem}>
                    <Link to={ROUTES.productDetail(line.product.slug)}>
                      <LazyImage
                        src={line.product.images[0]}
                        alt={line.product.name}
                        className={styles.lineImage}
                        wrapperClassName={styles.lineImage}
                        fit="cover"
                      />
                    </Link>
                    <div className={styles.lineBody}>
                      <div className={styles.lineHeader}>
                        <div>
                          <Link to={ROUTES.productDetail(line.product.slug)} className={styles.lineName}>
                            {line.product.name}
                          </Link>
                          {line.variant ? (
                            <p className={styles.lineVariant}>{line.variant.name}</p>
                          ) : null}
                        </div>
                        <PriceTag price={line.lineTotal} size="sm" />
                      </div>
                      <div className={styles.lineActions}>
                        <InputNumber
                          min={1}
                          max={line.variant?.stock ?? line.product.stock}
                          value={line.quantity}
                          onChange={(value) =>
                            void handleQuantity(
                              line.productId,
                              line.variantId,
                              value ?? 1,
                            )
                          }
                          size="small"
                        />
                        <Button
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() =>
                            void handleRemove(line.productId, line.variantId)
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
          </div>

          <aside className={`${styles.summary} glass`} aria-label="Order summary">
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Order summary</h2>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Estimated tax</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className={styles.summaryTotal}>
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
            {subtotal > 0 && subtotal < SHIPPING_THRESHOLD ? (
              <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                Add {formatCurrency(SHIPPING_THRESHOLD - subtotal)} more for free shipping.
              </p>
            ) : null}
            <Link to={ROUTES.checkout}>
              <Button type="primary" size="large" block disabled={isLoading || lines.length === 0}>
                Proceed to checkout
              </Button>
            </Link>
            <Link to={ROUTES.products}>
              <Button block>Continue shopping</Button>
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}
