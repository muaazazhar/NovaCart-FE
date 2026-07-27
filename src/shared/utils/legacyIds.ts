import type { CartItem } from '@/shared/types';

/** Mock catalog IDs from VITE_USE_MOCK era, e.g. prod-4 */
export const isLegacyMockProductId = (id: string): boolean =>
  /^prod-\d+$/i.test(id);

export const filterLegacyMockProductIds = (ids: string[]): string[] =>
  ids.filter((id) => id && !isLegacyMockProductId(id));

export const filterLegacyMockCartItems = (items: CartItem[]): CartItem[] =>
  items.filter((item) => item.productId && !isLegacyMockProductId(item.productId));
