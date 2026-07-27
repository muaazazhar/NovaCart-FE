import { Link } from 'react-router-dom';
import { Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { ROUTES } from '@/shared/constants';
import type { Product } from '@/shared/types';
import { formatCurrency } from '@/shared/utils/format';
import styles from './assistant.module.scss';

interface ComparisonTableProps {
  products: Product[];
  attributes: string[];
  title?: string;
  categoryNames?: Record<string, string>;
}

interface Row {
  key: string;
  attribute: string;
  [productId: string]: string;
}

export function ComparisonTable({
  products,
  attributes,
  title = 'Comparison',
  categoryNames = {},
}: ComparisonTableProps) {
  if (products.length < 2) return null;

  const columns: ColumnsType<Row> = [
    {
      title: 'Attribute',
      dataIndex: 'attribute',
      key: 'attribute',
      fixed: 'left',
      width: 110,
      render: (value: string) => <span className={styles.compareAttr}>{value}</span>,
    },
    ...products.map((product) => ({
      title: (
        <Link to={ROUTES.productDetail(product.slug)} className={styles.compareHead}>
          {product.name}
        </Link>
      ),
      dataIndex: product.id,
      key: product.id,
      render: (value: string) => value,
    })),
  ];

  const resolve = (product: Product, attribute: string): string => {
    switch (attribute) {
      case 'price':
        return formatCurrency(product.price);
      case 'rating':
        return `${product.rating}★ (${product.reviewCount})`;
      case 'stock':
        return product.stock > 0 ? `${product.stock} in stock` : 'Sold out';
      case 'category':
        return categoryNames[product.categoryId] || product.categoryId;
      case 'name':
        return product.name;
      default:
        return '—';
    }
  };

  const data: Row[] = attributes.map((attribute) => {
    const row: Row = {
      key: attribute,
      attribute: attribute.charAt(0).toUpperCase() + attribute.slice(1),
    };
    products.forEach((product) => {
      row[product.id] = resolve(product, attribute);
    });
    return row;
  });

  return (
    <div className={styles.comparison}>
      <div className={styles.blockTitle}>
        <Tag color="cyan">{title}</Tag>
      </div>
      <Table
        size="small"
        pagination={false}
        columns={columns}
        dataSource={data}
        scroll={{ x: true }}
        className={styles.compareTable}
      />
    </div>
  );
}
