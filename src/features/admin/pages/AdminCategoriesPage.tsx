import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { motion } from 'framer-motion';
import { useGetCategoriesQuery } from '@/features/catalog/api/catalogApi';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import type { Category } from '@/shared/types';
import { formatNumber } from '@/shared/utils/format';
import styles from './adminPages.module.scss';

export default function AdminCategoriesPage() {
  const { data = [], isLoading, isError, refetch } = useGetCategoriesQuery();

  const columns: ColumnsType<Category> = [
    {
      title: 'Category',
      key: 'name',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <LazyImage
            src={row.image}
            alt={row.name}
            style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }}
          />
          <div>
            <div style={{ fontWeight: 600 }}>{row.name}</div>
            <div className="text-muted" style={{ fontSize: 12 }}>
              /{row.slug}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Products',
      dataIndex: 'productCount',
      key: 'productCount',
      render: (value: number) => formatNumber(value),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
  ];

  if (isError) {
    return (
      <>
        <PageMeta title="Categories" description="Manage NovaCart categories." />
        <ErrorState onRetry={() => void refetch()} />
      </>
    );
  }

  return (
    <>
      <PageMeta title="Categories" description="Manage NovaCart categories." />
      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <PageHeader
          eyebrow="Catalog"
          title="Categories"
          description="Browse storefront categories backed by the catalog API."
        />
        <Table
          rowKey="id"
          loading={isLoading}
          columns={columns}
          dataSource={data}
          pagination={false}
        />
      </motion.div>
    </>
  );
}
