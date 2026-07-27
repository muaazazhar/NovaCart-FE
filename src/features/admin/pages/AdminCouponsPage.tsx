import { useCallback, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  DatePicker,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Skeleton,
  Space,
  Switch,
  Table,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined, GiftOutlined, PlusOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import dayjs, { type Dayjs } from 'dayjs';
import {
  useCreateCouponMutation,
  useDeleteCouponMutation,
  useGetCouponsQuery,
  useUpdateCouponMutation,
} from '@/features/catalog/api/catalogApi';
import {
  couponFormSchema,
  type CouponFormValues,
} from '@/features/admin/schemas/adminSchemas';
import { getApiErrorMessage } from '@/features/admin/utils/getApiErrorMessage';
import { notify } from '@/shared/components/feedback/notify';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import type { Coupon } from '@/shared/types';
import { formatCurrency } from '@/shared/utils/format';
import styles from './adminPages.module.scss';

const DEFAULT_VALUES: CouponFormValues = {
  code: '',
  description: '',
  type: 'percentage',
  value: 0,
  minOrderAmount: '',
  startsAt: '',
  endsAt: '',
  active: true,
};

export default function AdminCouponsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const {
    data: coupons = [],
    isLoading,
    isError,
    refetch,
  } = useGetCouponsQuery();

  const [createCoupon, { isLoading: isCreating }] = useCreateCouponMutation();
  const [updateCoupon, { isLoading: isUpdating }] = useUpdateCouponMutation();
  const [deleteCoupon] = useDeleteCouponMutation();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const openCreateModal = () => {
    setEditingCoupon(null);
    reset(DEFAULT_VALUES);
    setModalOpen(true);
  };

  const openEditModal = useCallback((coupon: Coupon) => {
    setEditingCoupon(coupon);
    reset({
      code: coupon.code,
      description: coupon.description,
      type: coupon.type,
      value: coupon.value,
      minOrderAmount: coupon.minOrderAmount ?? '',
      startsAt: coupon.startsAt,
      endsAt: coupon.endsAt,
      active: coupon.active,
    });
    setModalOpen(true);
  }, [reset]);

  const closeModal = () => {
    setEditingCoupon(null);
    setModalOpen(false);
    reset(DEFAULT_VALUES);
  };

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      code: values.code.toUpperCase(),
      description: values.description,
      type: values.type,
      value: values.value,
      minOrderAmount:
        values.minOrderAmount === '' || values.minOrderAmount === undefined
          ? undefined
          : Number(values.minOrderAmount),
      startsAt: values.startsAt,
      endsAt: values.endsAt,
      active: values.active,
    };

    try {
      if (editingCoupon) {
        await updateCoupon({ id: editingCoupon.id, data: payload }).unwrap();
        notify.success('Coupon updated');
      } else {
        await createCoupon(payload).unwrap();
        notify.success('Coupon created');
      }
      closeModal();
    } catch (error) {
      notify.error(getApiErrorMessage(error));
    }
  });

  const handleDelete = useCallback(async (id: string) => {
    try {
      await deleteCoupon(id).unwrap();
      notify.success('Coupon deleted');
    } catch (error) {
      notify.error(getApiErrorMessage(error));
    }
  }, [deleteCoupon]);

  const columns: ColumnsType<Coupon> = useMemo(
    () => [
      {
        title: 'Code',
        dataIndex: 'code',
        key: 'code',
        render: (value: string) => (
          <span style={{ fontWeight: 700, letterSpacing: '0.04em' }}>{value}</span>
        ),
      },
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'description',
      },
      {
        title: 'Type',
        dataIndex: 'type',
        key: 'type',
        render: (type: Coupon['type']) => (
          <Tag color={type === 'percentage' ? 'cyan' : 'blue'}>{type}</Tag>
        ),
      },
      {
        title: 'Value',
        key: 'value',
        render: (_, record) =>
          record.type === 'percentage'
            ? `${record.value}%`
            : formatCurrency(record.value),
      },
      {
        title: 'Min order',
        dataIndex: 'minOrderAmount',
        key: 'minOrderAmount',
        render: (value?: number) => (value ? formatCurrency(value) : '—'),
      },
      {
        title: 'Valid',
        key: 'dates',
        render: (_, record) =>
          `${dayjs(record.startsAt).format('MMM D, YYYY')} – ${dayjs(record.endsAt).format('MMM D, YYYY')}`,
      },
      {
        title: 'Status',
        dataIndex: 'active',
        key: 'active',
        render: (active: boolean) => (
          <Tag color={active ? 'green' : 'default'}>
            {active ? 'Active' : 'Inactive'}
          </Tag>
        ),
      },
      {
        title: 'Used',
        key: 'used',
        render: (_, record) =>
          record.maxUses
            ? `${record.usedCount} / ${record.maxUses}`
            : String(record.usedCount),
      },
      {
        title: 'Actions',
        key: 'actions',
        render: (_, record) => (
          <Space size="small">
            <Button
              type="text"
              icon={<EditOutlined />}
              aria-label={`Edit ${record.code}`}
              onClick={() => openEditModal(record)}
            />
            <Popconfirm
              title="Delete this coupon?"
              description="Customers will no longer be able to use this code."
              okText="Delete"
              okButtonProps={{ danger: true }}
              onConfirm={() => void handleDelete(record.id)}
            >
              <Button type="text" danger>
                Delete
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [handleDelete, openEditModal],
  );

  if (isError && !isLoading) {
    return (
      <>
        <PageMeta title="Coupons" description="Manage NovaCart discount codes." />
        <ErrorState onRetry={() => void refetch()} />
      </>
    );
  }

  return (
    <>
      <PageMeta title="Coupons" description="Manage NovaCart discount codes." />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <PageHeader
          eyebrow="Promotions"
          title="Coupons"
          description="Create and manage discount codes for your storefront."
          actions={
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
              Add coupon
            </Button>
          }
        />

        <section className={styles.section}>
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 8 }} />
          ) : coupons.length ? (
            <Table<Coupon>
              columns={columns}
              dataSource={coupons}
              rowKey="id"
              scroll={{ x: 960 }}
              pagination={{ pageSize: 10, showSizeChanger: false }}
            />
          ) : (
            <EmptyState
              icon={<GiftOutlined />}
              title="No coupons yet"
              description="Create your first discount code to boost conversions."
              ctaLabel="Add coupon"
              onCtaClick={openCreateModal}
            />
          )}
        </section>
      </motion.div>

      <Modal
        title={editingCoupon ? 'Edit coupon' : 'Create coupon'}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => void onSubmit()}
        confirmLoading={isCreating || isUpdating}
        okText={editingCoupon ? 'Save changes' : 'Create coupon'}
        width={560}
        destroyOnClose
      >
        <form onSubmit={(event) => void onSubmit(event)} noValidate>
          <div className={styles.formGrid}>
            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="coupon-code">
                Code
              </label>
              <Controller
                name="code"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="coupon-code"
                    placeholder="SUMMER20"
                    style={{ textTransform: 'uppercase' }}
                  />
                )}
              />
              {errors.code ? (
                <p className={styles.formError}>{errors.code.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="coupon-type">
                Type
              </label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    id="coupon-type"
                    options={[
                      { value: 'percentage', label: 'Percentage' },
                      { value: 'fixed', label: 'Fixed amount' },
                    ]}
                  />
                )}
              />
            </div>

            <div className={`${styles.formField} ${styles.formFieldFull}`}>
              <label className={styles.formLabel} htmlFor="coupon-desc">
                Description
              </label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Input.TextArea {...field} id="coupon-desc" rows={2} />
                )}
              />
              {errors.description ? (
                <p className={styles.formError}>{errors.description.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="coupon-value">
                Value
              </label>
              <Controller
                name="value"
                control={control}
                render={({ field }) => (
                  <InputNumber {...field} id="coupon-value" min={0} style={{ width: '100%' }} />
                )}
              />
              {errors.value ? (
                <p className={styles.formError}>{errors.value.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="coupon-min">
                Min order amount
              </label>
              <Controller
                name="minOrderAmount"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    id="coupon-min"
                    min={0}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                )}
              />
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="coupon-starts">
                Starts at
              </label>
              <Controller
                name="startsAt"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    id="coupon-starts"
                    style={{ width: '100%' }}
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(date: Dayjs | null) =>
                      field.onChange(date ? date.toISOString() : '')
                    }
                  />
                )}
              />
              {errors.startsAt ? (
                <p className={styles.formError}>{errors.startsAt.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="coupon-ends">
                Ends at
              </label>
              <Controller
                name="endsAt"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    id="coupon-ends"
                    style={{ width: '100%' }}
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(date: Dayjs | null) =>
                      field.onChange(date ? date.toISOString() : '')
                    }
                  />
                )}
              />
              {errors.endsAt ? (
                <p className={styles.formError}>{errors.endsAt.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="coupon-active">
                Active
              </label>
              <Controller
                name="active"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Switch id="coupon-active" checked={value} onChange={onChange} />
                )}
              />
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
