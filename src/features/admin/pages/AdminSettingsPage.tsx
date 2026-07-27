import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, InputNumber, Popconfirm, Skeleton } from 'antd';
import { motion } from 'framer-motion';
import {
  adminSettingsSchema,
  type AdminSettingsValues,
} from '@/features/admin/schemas/adminSchemas';
import { notify } from '@/shared/components/feedback/notify';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ThemeToggle } from '@/shared/components/ui/ThemeToggle';
import { STORAGE_KEYS } from '@/shared/constants';
import styles from './adminPages.module.scss';

const SETTINGS_KEY = 'novacart.adminSettings';

const DEFAULT_SETTINGS: AdminSettingsValues = {
  storeName: 'NovaCart',
  supportEmail: 'support@novacart.app',
  currency: 'USD',
  taxRate: 8,
  shippingFlatRate: 9.99,
};

function loadSettings(): AdminSettingsValues {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as AdminSettingsValues;
    return adminSettingsSchema.parse(parsed);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function AdminSettingsPage() {
  const [isReady, setIsReady] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdminSettingsValues>({
    resolver: zodResolver(adminSettingsSchema),
    defaultValues: DEFAULT_SETTINGS,
  });

  useEffect(() => {
    reset(loadSettings());
    setIsReady(true);
  }, [reset]);

  const onSubmit = handleSubmit((values) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(values));
    notify.success('Settings saved');
  });

  const handleClearCart = () => {
    localStorage.removeItem(STORAGE_KEYS.cart);
    notify.success('Cart cache cleared');
  };

  return (
    <>
      <PageMeta
        title="Settings"
        description="Configure NovaCart store settings and preferences."
      />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <PageHeader
          eyebrow="Configuration"
          title="Settings"
          description="Manage store details, regional defaults, and local preferences."
        />

        <div className={styles.settingsGrid}>
          {!isReady ? (
            <Skeleton active paragraph={{ rows: 10 }} />
          ) : (
            <>
          <section className={styles.settingsCard}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Store settings</h2>
                <p className={styles.sectionSubtitle}>
                  Saved locally under <code>{SETTINGS_KEY}</code>
                </p>
              </div>
            </div>

            <form onSubmit={(event) => void onSubmit(event)} noValidate>
              <div className={styles.formGrid}>
                <div className={`${styles.formField} ${styles.formFieldFull}`}>
                  <label className={styles.formLabel} htmlFor="settings-store-name">
                    Store name
                  </label>
                  <Controller
                    name="storeName"
                    control={control}
                    render={({ field }) => (
                      <Input {...field} id="settings-store-name" size="large" />
                    )}
                  />
                  {errors.storeName ? (
                    <p className={styles.formError}>{errors.storeName.message}</p>
                  ) : null}
                </div>

                <div className={`${styles.formField} ${styles.formFieldFull}`}>
                  <label className={styles.formLabel} htmlFor="settings-email">
                    Support email
                  </label>
                  <Controller
                    name="supportEmail"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="settings-email"
                        type="email"
                        size="large"
                      />
                    )}
                  />
                  {errors.supportEmail ? (
                    <p className={styles.formError}>{errors.supportEmail.message}</p>
                  ) : null}
                </div>

                <div className={styles.formField}>
                  <label className={styles.formLabel} htmlFor="settings-currency">
                    Currency
                  </label>
                  <Controller
                    name="currency"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="settings-currency"
                        maxLength={3}
                        style={{ textTransform: 'uppercase' }}
                      />
                    )}
                  />
                  {errors.currency ? (
                    <p className={styles.formError}>{errors.currency.message}</p>
                  ) : null}
                </div>

                <div className={styles.formField}>
                  <label className={styles.formLabel} htmlFor="settings-tax">
                    Tax rate (%)
                  </label>
                  <Controller
                    name="taxRate"
                    control={control}
                    render={({ field }) => (
                      <InputNumber
                        {...field}
                        id="settings-tax"
                        min={0}
                        max={100}
                        style={{ width: '100%' }}
                      />
                    )}
                  />
                  {errors.taxRate ? (
                    <p className={styles.formError}>{errors.taxRate.message}</p>
                  ) : null}
                </div>

                <div className={styles.formField}>
                  <label className={styles.formLabel} htmlFor="settings-shipping">
                    Shipping flat rate
                  </label>
                  <Controller
                    name="shippingFlatRate"
                    control={control}
                    render={({ field }) => (
                      <InputNumber
                        {...field}
                        id="settings-shipping"
                        min={0}
                        prefix="$"
                        style={{ width: '100%' }}
                      />
                    )}
                  />
                  {errors.shippingFlatRate ? (
                    <p className={styles.formError}>
                      {errors.shippingFlatRate.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <Button
                type="primary"
                htmlType="submit"
                loading={isSubmitting}
                style={{ marginTop: '1rem' }}
              >
                Save settings
              </Button>
            </form>
          </section>

          <section className={styles.settingsCard}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Theme preference</h2>
                <p className={styles.sectionSubtitle}>
                  Appearance is controlled globally via the header toggle
                </p>
              </div>
              <ThemeToggle />
            </div>
            <p className={styles.themeNote}>
              Light and dark modes use NovaCart&apos;s teal accent palette. Your
              choice persists in local storage and applies across the storefront
              and admin panel.
            </p>
          </section>

          <section className={`${styles.settingsCard} ${styles.dangerZone}`}>
            <h2 className={styles.dangerTitle}>Danger zone</h2>
            <p className={styles.dangerText}>
              Clear the mock cart data stored in local storage. This removes saved
              cart items for the current browser session only.
            </p>
            <Popconfirm
              title="Clear cart cache?"
              description="This removes cart items from local storage."
              okText="Clear cache"
              okButtonProps={{ danger: true }}
              onConfirm={handleClearCart}
            >
              <Button danger>Clear cart cache</Button>
            </Popconfirm>
          </section>
            </>
          )}
        </div>
      </motion.div>
    </>
  );
}
