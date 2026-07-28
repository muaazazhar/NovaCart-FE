import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Radio, Select, Skeleton } from 'antd';
import { LockOutlined, TagOutlined } from '@ant-design/icons';
import { useAppSelector } from '@/app/store';
import { useCartActions } from '@/features/cart/hooks/useCartActions';
import { useAddCartItemMutation } from '@/features/cart/api/cartApi';
import { useCreateAddressMutation } from '@/features/checkout/api/addressApi';
import {
  useCreateOrderMutation,
  useValidateCouponMutation,
} from '@/features/catalog/api/catalogApi';
import {
  checkoutSchema,
  type CheckoutFormValues,
} from '@/features/checkout/schemas/checkoutSchema';
import { useCartLines } from '@/shared/hooks/useCartLines';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { notify } from '@/shared/components/feedback/notify';
import { ROUTES } from '@/shared/constants';
import type { Coupon } from '@/shared/types';
import { formatCurrency } from '@/shared/utils/format';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';
import styles from './checkoutPage.module.scss';

const SHIPPING_THRESHOLD = 100;
const SHIPPING_FLAT = 12;
const TAX_RATE = 0.08;

const toApiPaymentMethod = (
  method: CheckoutFormValues['paymentMethod'],
): 'CARD' | 'PAYPAL' | 'WALLET' => {
  if (method === 'paypal') return 'PAYPAL';
  if (method === 'apple_pay') return 'WALLET';
  return 'CARD';
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const cartItems = useAppSelector((state) => state.cart.items);
  const { lines, subtotal, isLoading: cartLoading } = useCartLines();
  const { emptyCart } = useCartActions();

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [discount, setDiscount] = useState(0);

  const [validateCoupon, { isLoading: validatingCoupon }] = useValidateCouponMutation();
  const [createAddress] = useCreateAddressMutation();
  const [addCartItem] = useAddCartItemMutation();
  const [createOrder, { isLoading: placingOrder }] = useCreateOrderMutation();

  const shipping = subtotal >= SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FLAT;
  const tax = (subtotal - discount) * TAX_RATE;
  const total = subtotal - discount + shipping + tax;

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      line1: '',
      line2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
      paymentMethod: 'card',
      couponCode: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvc: '',
      cardName: '',
    },
  });

  const paymentMethod = watch('paymentMethod');
  const showCardFields = paymentMethod === 'card';

  const handleApplyCoupon = async (code: string) => {
    if (!code.trim()) {
      notify.error('Enter a coupon code');
      return;
    }

    try {
      const result = await validateCoupon({ code: code.trim(), subtotal }).unwrap();
      setAppliedCoupon(result.coupon);
      setDiscount(result.discount);
      notify.success(`Coupon ${result.coupon.code} applied`);
    } catch (error) {
      setAppliedCoupon(null);
      setDiscount(0);
      notify.error(getApiErrorMessage(error));
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    if (!user) return;

    try {
      // Ensure every local line exists on the server cart before order create.
      for (const item of cartItems) {
        if (item.cartItemId) continue;
        await addCartItem({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        }).unwrap();
      }

      const address = await createAddress({
        type: 'SHIPPING',
        label: 'Shipping',
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone || '0000000000',
        street: values.line1,
        street2: values.line2 || undefined,
        city: values.city,
        state: values.state,
        postalCode: values.postalCode,
        country: values.country,
        isDefault: true,
      }).unwrap();

      const order = await createOrder({
        shippingAddressId: address.id,
        billingAddressId: address.id,
        paymentMethod: toApiPaymentMethod(values.paymentMethod),
        couponCode: appliedCoupon?.code,
      }).unwrap();

      await emptyCart();
      notify.success('Order placed successfully');
      navigate(ROUTES.orderDetail(order.id));
    } catch (error) {
      notify.error(getApiErrorMessage(error));
    }
  });

  if (!isAuthenticated) {
    return (
      <>
        <PageMeta title="Checkout" description="Complete your NovaCart purchase." />
        <div className="container section">
          <PageHeader title="Checkout" />
          <div className={`${styles.authPrompt} glass`}>
            <LockOutlined style={{ fontSize: '2rem', color: 'var(--nc-primary)' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Sign in to checkout</h2>
            <p className="text-muted" style={{ maxWidth: '42ch' }}>
              Create an account or sign in to save your details and track orders.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to={ROUTES.login} state={{ from: ROUTES.checkout }}>
                <Button type="primary" size="large">
                  Sign in
                </Button>
              </Link>
              <Link to={ROUTES.register}>
                <Button size="large">Create account</Button>
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!cartLoading && lines.length === 0) {
    return (
      <>
        <PageMeta title="Checkout" description="Complete your NovaCart purchase." />
        <div className="container section">
          <PageHeader title="Checkout" />
          <EmptyState
            icon={<TagOutlined />}
            title="Nothing to checkout"
            description="Your cart is empty. Add items before completing your order."
            ctaLabel="Browse shop"
            ctaHref={ROUTES.products}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta title="Checkout" description="Complete your NovaCart purchase." />

      <div className="container section">
        <PageHeader
          title="Checkout"
          description="Secure checkout with encrypted payment details."
        />

        {cartLoading ? (
          <Skeleton active paragraph={{ rows: 10 }} />
        ) : (
          <form className={styles.layout} onSubmit={onSubmit} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <section className={`${styles.formSection} glass`}>
                <h2 className={styles.sectionTitle}>Contact</h2>
                <div className={`${styles.fieldGrid} ${styles.fieldGridTwo}`}>
                  <div className={styles.field}>
                    <label htmlFor="checkout-first-name">First name</label>
                    <Controller
                      name="firstName"
                      control={control}
                      render={({ field }) => <Input {...field} id="checkout-first-name" size="large" />}
                    />
                    {errors.firstName ? <span className={styles.error}>{errors.firstName.message}</span> : null}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="checkout-last-name">Last name</label>
                    <Controller
                      name="lastName"
                      control={control}
                      render={({ field }) => <Input {...field} id="checkout-last-name" size="large" />}
                    />
                    {errors.lastName ? <span className={styles.error}>{errors.lastName.message}</span> : null}
                  </div>
                </div>
                <div className={`${styles.fieldGrid} ${styles.fieldGridTwo}`}>
                  <div className={styles.field}>
                    <label htmlFor="checkout-email">Email</label>
                    <Controller
                      name="email"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} id="checkout-email" type="email" size="large" />
                      )}
                    />
                    {errors.email ? <span className={styles.error}>{errors.email.message}</span> : null}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="checkout-phone">Phone</label>
                    <Controller
                      name="phone"
                      control={control}
                      render={({ field }) => <Input {...field} id="checkout-phone" size="large" />}
                    />
                    {errors.phone ? <span className={styles.error}>{errors.phone.message}</span> : null}
                  </div>
                </div>
              </section>

              <section className={`${styles.formSection} glass`}>
                <h2 className={styles.sectionTitle}>Shipping address</h2>
                <div className={styles.fieldGrid}>
                  <div className={styles.field}>
                    <label htmlFor="checkout-line1">Address</label>
                    <Controller
                      name="line1"
                      control={control}
                      render={({ field }) => <Input {...field} id="checkout-line1" size="large" />}
                    />
                    {errors.line1 ? <span className={styles.error}>{errors.line1.message}</span> : null}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="checkout-line2">Apartment, suite, etc. (optional)</label>
                    <Controller
                      name="line2"
                      control={control}
                      render={({ field }) => <Input {...field} id="checkout-line2" size="large" />}
                    />
                  </div>
                </div>
                <div className={`${styles.fieldGrid} ${styles.fieldGridTwo}`}>
                  <div className={styles.field}>
                    <label htmlFor="checkout-city">City</label>
                    <Controller
                      name="city"
                      control={control}
                      render={({ field }) => <Input {...field} id="checkout-city" size="large" />}
                    />
                    {errors.city ? <span className={styles.error}>{errors.city.message}</span> : null}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="checkout-state">State</label>
                    <Controller
                      name="state"
                      control={control}
                      render={({ field }) => <Input {...field} id="checkout-state" size="large" />}
                    />
                    {errors.state ? <span className={styles.error}>{errors.state.message}</span> : null}
                  </div>
                </div>
                <div className={`${styles.fieldGrid} ${styles.fieldGridTwo}`}>
                  <div className={styles.field}>
                    <label htmlFor="checkout-postal">Postal code</label>
                    <Controller
                      name="postalCode"
                      control={control}
                      render={({ field }) => <Input {...field} id="checkout-postal" size="large" />}
                    />
                    {errors.postalCode ? (
                      <span className={styles.error}>{errors.postalCode.message}</span>
                    ) : null}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="checkout-country">Country</label>
                    <Controller
                      name="country"
                      control={control}
                      render={({ field }) => (
                        <Select
                          {...field}
                          id="checkout-country"
                          size="large"
                          options={[
                            { label: 'United States', value: 'United States' },
                            { label: 'Canada', value: 'Canada' },
                            { label: 'United Kingdom', value: 'United Kingdom' },
                          ]}
                        />
                      )}
                    />
                    {errors.country ? <span className={styles.error}>{errors.country.message}</span> : null}
                  </div>
                </div>
              </section>

              <section className={`${styles.formSection} glass`}>
                <h2 className={styles.sectionTitle}>Payment</h2>
                <Controller
                  name="paymentMethod"
                  control={control}
                  render={({ field }) => (
                    <Radio.Group {...field} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <Radio value="card">Credit or debit card</Radio>
                      <Radio value="paypal">PayPal</Radio>
                      <Radio value="apple_pay">Apple Pay</Radio>
                    </Radio.Group>
                  )}
                />

                {showCardFields ? (
                  <div className={styles.fieldGrid} style={{ marginTop: '0.75rem' }}>
                    <div className={styles.field}>
                      <label htmlFor="checkout-card-name">Name on card</label>
                      <Controller
                        name="cardName"
                        control={control}
                        render={({ field }) => <Input {...field} id="checkout-card-name" size="large" />}
                      />
                      {errors.cardName ? <span className={styles.error}>{errors.cardName.message}</span> : null}
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="checkout-card-number">Card number</label>
                      <Controller
                        name="cardNumber"
                        control={control}
                        render={({ field }) => (
                          <Input {...field} id="checkout-card-number" size="large" placeholder="4242 4242 4242 4242" />
                        )}
                      />
                      {errors.cardNumber ? (
                        <span className={styles.error}>{errors.cardNumber.message}</span>
                      ) : null}
                    </div>
                    <div className={`${styles.fieldGrid} ${styles.fieldGridTwo}`}>
                      <div className={styles.field}>
                        <label htmlFor="checkout-card-expiry">Expiry</label>
                        <Controller
                          name="cardExpiry"
                          control={control}
                          render={({ field }) => (
                            <Input {...field} id="checkout-card-expiry" size="large" placeholder="MM/YY" />
                          )}
                        />
                        {errors.cardExpiry ? (
                          <span className={styles.error}>{errors.cardExpiry.message}</span>
                        ) : null}
                      </div>
                      <div className={styles.field}>
                        <label htmlFor="checkout-card-cvc">CVC</label>
                        <Controller
                          name="cardCvc"
                          control={control}
                          render={({ field }) => <Input {...field} id="checkout-card-cvc" size="large" />}
                        />
                        {errors.cardCvc ? <span className={styles.error}>{errors.cardCvc.message}</span> : null}
                      </div>
                    </div>
                  </div>
                ) : null}
              </section>
            </div>

            <aside className={`${styles.summary} glass`}>
              <h2 style={{ fontSize: '1.0625rem', fontWeight: 700 }}>Order summary</h2>
              {lines.map((line) => (
                <div key={`${line.productId}-${line.variantId ?? 'default'}`} className={styles.summaryRow}>
                  <span>
                    {line.product.name} × {line.quantity}
                  </span>
                  <span>{formatCurrency(line.lineTotal)}</span>
                </div>
              ))}
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 ? (
                <div className={styles.summaryRow}>
                  <span>Discount</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              ) : null}
              <div className={styles.summaryRow}>
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Tax</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className={styles.summaryTotal}>
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>

              <div className={styles.couponRow}>
                <Controller
                  name="couponCode"
                  control={control}
                  render={({ field }) => (
                    <Input {...field} placeholder="Coupon code" aria-label="Coupon code" />
                  )}
                />
                <Button
                  type="default"
                  loading={validatingCoupon}
                  onClick={() => {
                    const code = watch('couponCode');
                    if (code) void handleApplyCoupon(code);
                  }}
                >
                  Apply
                </Button>
              </div>
              {appliedCoupon ? (
                <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                  {appliedCoupon.description}
                </p>
              ) : (
                <Button
                  type="link"
                  size="small"
                  style={{ padding: 0, height: 'auto' }}
                  onClick={() => {
                    setValue('couponCode', 'WELCOME15');
                    void handleApplyCoupon('WELCOME15');
                  }}
                >
                  Try WELCOME15
                </Button>
              )}

              <Button
                type="primary"
                size="large"
                htmlType="submit"
                block
                loading={placingOrder}
                icon={<LockOutlined />}
              >
                Place order
              </Button>
            </aside>
          </form>
        )}
      </div>
    </>
  );
}
