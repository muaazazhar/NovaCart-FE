import { useCallback, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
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
import { EditOutlined, PlusOutlined, ShoppingOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import {
  useGetBrandsQuery,
  useGetCategoriesQuery,
} from '@/features/catalog/api/catalogApi';
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useGetProductsQuery,
  useUpdateProductMutation,
} from '@/features/product/api/productApi';
import {
  productFormSchema,
  type ProductFormValues,
} from '@/features/admin/schemas/adminSchemas';
import { getApiErrorMessage } from '@/features/admin/utils/getApiErrorMessage';
import { PRODUCT_STATUS_COLORS } from '@/features/admin/utils/orderStatus';
import { notify } from '@/shared/components/feedback/notify';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { useDebounce } from '@/shared/hooks/useDebounce';
import type { Product } from '@/shared/types';
import { formatCurrency, slugify } from '@/shared/utils/format';
import styles from './adminPages.module.scss';

const DEFAULT_VALUES: ProductFormValues = {
  name: '',
  slug: '',
  shortDescription: '',
  description: '',
  price: 0,
  compareAtPrice: '',
  stock: 0,
  categoryId: '',
  brandId: '',
  status: 'draft',
  featured: false,
};

export default function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: brands = [] } = useGetBrandsQuery();
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetProductsQuery({
    q: debouncedSearch || undefined,
    page,
    pageSize: 10,
  });

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const watchedName = watch('name');

  const openCreateModal = () => {
    setEditingProduct(null);
    reset(DEFAULT_VALUES);
    setModalOpen(true);
  };

  const handleDelete = useCallback(async (id: string) => {
    try {
      await deleteProduct(id).unwrap();
      notify.success('Product deleted');
    } catch (error) {
      notify.error(getApiErrorMessage(error));
    }
  }, [deleteProduct]);

  const openEditModal = useCallback((product: Product) => {
    setEditingProduct(product);
    reset({
      name: product.name,
      slug: product.slug,
      shortDescription: product.shortDescription,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice ?? '',
      stock: product.stock,
      categoryId: product.categoryId,
      brandId: product.brandId,
      status: product.status,
      featured: product.featured,
    });
    setModalOpen(true);
  }, [reset]);

  const closeModal = () => {
    setModalOpen(false);
    setEditingProduct(null);
    reset(DEFAULT_VALUES);
  };

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      name: values.name,
      slug: values.slug,
      shortDescription: values.shortDescription,
      description: values.description,
      price: values.price,
      compareAtPrice:
        values.compareAtPrice === '' || values.compareAtPrice === undefined
          ? undefined
          : Number(values.compareAtPrice),
      stock: values.stock,
      categoryId: values.categoryId,
      brandId: values.brandId,
      status: values.status,
      featured: values.featured,
    };

    try {
      if (editingProduct) {
        await updateProduct({ id: editingProduct.id, data: payload }).unwrap();
        notify.success('Product updated');
      } else {
        await createProduct(payload).unwrap();
        notify.success('Product created');
      }
      closeModal();
    } catch (error) {
      notify.error(getApiErrorMessage(error));
    }
  });

  const handleNameBlur = () => {
    if (!editingProduct && watchedName && !watch('slug')) {
      setValue('slug', slugify(watchedName), { shouldValidate: true });
    }
  };

  const columns: ColumnsType<Product> = useMemo(
    () => [
      {
        title: 'Product',
        key: 'product',
        render: (_, record) => (
          <div className={styles.productCell}>
            <LazyImage
              src={record.images[0]}
              alt=""
              className={styles.productThumb}
              wrapperClassName={styles.productThumb}
              fit="cover"
            />
            <span className={styles.productName}>{record.name}</span>
          </div>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: Product['status']) => (
          <Tag color={PRODUCT_STATUS_COLORS[status]}>{status}</Tag>
        ),
      },
      {
        title: 'Stock',
        dataIndex: 'stock',
        key: 'stock',
        render: (value: number) => (
          <Tag color={value < 25 ? 'red' : 'default'}>{value}</Tag>
        ),
      },
      {
        title: 'Price',
        dataIndex: 'price',
        key: 'price',
        render: (value: number) => formatCurrency(value),
      },
      {
        title: 'Actions',
        key: 'actions',
        render: (_, record) => (
          <Space size="small">
            <Button
              type="text"
              icon={<EditOutlined />}
              aria-label={`Edit ${record.name}`}
              onClick={() => openEditModal(record)}
            />
            <Popconfirm
              title="Delete this product?"
              description="This action cannot be undone."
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
        <PageMeta title="Products" description="Manage NovaCart product catalog." />
        <ErrorState onRetry={() => void refetch()} />
      </>
    );
  }

  return (
    <>
      <PageMeta title="Products" description="Manage NovaCart product catalog." />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <PageHeader
          eyebrow="Catalog"
          title="Products"
          description="Create, edit, and organize products in your storefront catalog."
          actions={
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
              Add product
            </Button>
          }
        />

        <section className={styles.section}>
          <div className={styles.toolbar}>
            <Input.Search
              allowClear
              placeholder="Search products..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              style={{ maxWidth: 320 }}
            />
          </div>

          {isLoading ? (
            <Skeleton active paragraph={{ rows: 8 }} />
          ) : data?.data.length ? (
            <Table<Product>
              columns={columns}
              dataSource={data.data}
              rowKey="id"
              loading={isFetching}
              pagination={{
                current: page,
                pageSize: data.pageSize,
                total: data.total,
                showSizeChanger: false,
                onChange: (nextPage) => setPage(nextPage),
              }}
            />
          ) : (
            <EmptyState
              icon={<ShoppingOutlined />}
              title="No products found"
              description={
                debouncedSearch
                  ? 'Try a different search term.'
                  : 'Add your first product to get started.'
              }
              ctaLabel={debouncedSearch ? undefined : 'Add product'}
              onCtaClick={debouncedSearch ? undefined : openCreateModal}
            />
          )}
        </section>
      </motion.div>

      <Modal
        title={editingProduct ? 'Edit product' : 'Create product'}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => void onSubmit()}
        confirmLoading={isCreating || isUpdating}
        okText={editingProduct ? 'Save changes' : 'Create product'}
        width={640}
        destroyOnClose
      >
        <form onSubmit={(event) => void onSubmit(event)} noValidate>
          <div className={styles.formGrid}>
            <div className={`${styles.formField} ${styles.formFieldFull}`}>
              <label className={styles.formLabel} htmlFor="product-name">
                Name
              </label>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="product-name"
                    onBlur={() => {
                      field.onBlur();
                      handleNameBlur();
                    }}
                  />
                )}
              />
              {errors.name ? (
                <p className={styles.formError}>{errors.name.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="product-slug">
                Slug
              </label>
              <Controller
                name="slug"
                control={control}
                render={({ field }) => <Input {...field} id="product-slug" />}
              />
              {errors.slug ? (
                <p className={styles.formError}>{errors.slug.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="product-status">
                Status
              </label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    id="product-status"
                    options={[
                      { value: 'active', label: 'Active' },
                      { value: 'draft', label: 'Draft' },
                      { value: 'archived', label: 'Archived' },
                    ]}
                  />
                )}
              />
            </div>

            <div className={`${styles.formField} ${styles.formFieldFull}`}>
              <label className={styles.formLabel} htmlFor="product-short-desc">
                Short description
              </label>
              <Controller
                name="shortDescription"
                control={control}
                render={({ field }) => (
                  <Input.TextArea {...field} id="product-short-desc" rows={2} />
                )}
              />
              {errors.shortDescription ? (
                <p className={styles.formError}>{errors.shortDescription.message}</p>
              ) : null}
            </div>

            <div className={`${styles.formField} ${styles.formFieldFull}`}>
              <label className={styles.formLabel} htmlFor="product-desc">
                Description
              </label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Input.TextArea {...field} id="product-desc" rows={4} />
                )}
              />
              {errors.description ? (
                <p className={styles.formError}>{errors.description.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="product-price">
                Price
              </label>
              <Controller
                name="price"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    id="product-price"
                    min={0}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                )}
              />
              {errors.price ? (
                <p className={styles.formError}>{errors.price.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="product-compare">
                Compare at price
              </label>
              <Controller
                name="compareAtPrice"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    id="product-compare"
                    min={0}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                )}
              />
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="product-stock">
                Stock
              </label>
              <Controller
                name="stock"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    id="product-stock"
                    min={0}
                    style={{ width: '100%' }}
                  />
                )}
              />
              {errors.stock ? (
                <p className={styles.formError}>{errors.stock.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="product-category">
                Category
              </label>
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    id="product-category"
                    placeholder="Select category"
                    options={categories.map((category) => ({
                      value: category.id,
                      label: category.name,
                    }))}
                  />
                )}
              />
              {errors.categoryId ? (
                <p className={styles.formError}>{errors.categoryId.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="product-brand">
                Brand
              </label>
              <Controller
                name="brandId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    id="product-brand"
                    placeholder="Select brand"
                    options={brands.map((brand) => ({
                      value: brand.id,
                      label: brand.name,
                    }))}
                  />
                )}
              />
              {errors.brandId ? (
                <p className={styles.formError}>{errors.brandId.message}</p>
              ) : null}
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel} htmlFor="product-featured">
                Featured
              </label>
              <Controller
                name="featured"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Switch
                    id="product-featured"
                    checked={value}
                    onChange={onChange}
                  />
                )}
              />
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
