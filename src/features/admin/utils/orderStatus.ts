import type { OrderStatus } from '@/shared/types';

export const ORDER_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'refunded', label: 'Refunded' },
];

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'gold',
  confirmed: 'blue',
  processing: 'cyan',
  shipped: 'geekblue',
  delivered: 'green',
  cancelled: 'red',
  refunded: 'default',
};

export const PRODUCT_STATUS_COLORS: Record<
  'active' | 'draft' | 'archived',
  string
> = {
  active: 'green',
  draft: 'orange',
  archived: 'default',
};
