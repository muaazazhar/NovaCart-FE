import { baseApi } from '@/app/api/baseApi';
import { normalizeProduct } from '@/shared/api/normalize';
import type { CartItem, Product, ProductVariant } from '@/shared/types';

export interface ServerCartLine {
  id: string;
  productId: string;
  variantId?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  product: Product;
  variant?: ProductVariant;
}

export interface ServerCart {
  id: string;
  items: ServerCartLine[];
  summary: { itemCount: number; subtotal: number };
}

type ApiCartItem = {
  id?: string;
  productId?: string;
  variantId?: string | null;
  quantity?: number;
  unitPrice?: number | string;
  lineTotal?: number | string;
  product?: Record<string, unknown>;
  variant?: Record<string, unknown> | null;
};

type ApiCart = {
  id?: string;
  items?: ApiCartItem[];
  summary?: { itemCount?: number; subtotal?: number | string };
};

const toNumber = (value: unknown, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const unwrapCartPayload = (response: unknown): ApiCart => {
  if (!response || typeof response !== 'object') return {};
  const root = response as { data?: ApiCart } & ApiCart;
  return root.data ?? root;
};

export const normalizeServerCart = (response: unknown): ServerCart => {
  const cart = unwrapCartPayload(response);
  const items = (cart.items ?? []).map((item, index) => {
    const product = item.product
      ? normalizeProduct(item.product as Parameters<typeof normalizeProduct>[0])
      : normalizeProduct({
          id: String(item.productId ?? `unknown-${index}`),
          name: 'Product',
          slug: String(item.productId ?? `unknown-${index}`),
          description: '',
          shortDescription: '',
          images: [],
          categoryId: '',
          brandId: '',
          collectionIds: [],
          tags: [],
          rating: 0,
          reviewCount: 0,
          stock: 0,
          status: 'active',
          featured: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          price: toNumber(item.unitPrice),
          variants: [],
        } as Parameters<typeof normalizeProduct>[0]);

    const variant = item.variant
      ? ({
          id: String((item.variant as { id?: string }).id ?? ''),
          sku: String((item.variant as { sku?: string }).sku ?? ''),
          name: String((item.variant as { name?: string }).name ?? 'Variant'),
          price: toNumber((item.variant as { price?: unknown }).price, toNumber(item.unitPrice)),
          stock: toNumber((item.variant as { stock?: unknown }).stock),
          attributes:
            ((item.variant as { attributes?: Record<string, string> }).attributes as Record<
              string,
              string
            >) ?? {},
        } satisfies ProductVariant)
      : undefined;

    const quantity = Math.max(1, toNumber(item.quantity, 1));
    const unitPrice = toNumber(item.unitPrice, variant?.price ?? product.price);

    return {
      id: String(item.id ?? `${item.productId}-${item.variantId ?? 'default'}`),
      productId: String(item.productId ?? product.id),
      variantId: item.variantId ?? undefined,
      quantity,
      unitPrice,
      lineTotal: toNumber(item.lineTotal, unitPrice * quantity),
      product,
      variant,
    } satisfies ServerCartLine;
  });

  return {
    id: String(cart.id ?? ''),
    items,
    summary: {
      itemCount: toNumber(cart.summary?.itemCount, items.reduce((s, i) => s + i.quantity, 0)),
      subtotal: toNumber(cart.summary?.subtotal, items.reduce((s, i) => s + i.lineTotal, 0)),
    },
  };
};

export const serverCartToLocalItems = (cart: ServerCart): CartItem[] =>
  cart.items.map((item) => ({
    productId: item.productId,
    variantId: item.variantId ?? undefined,
    quantity: item.quantity,
    cartItemId: item.id,
  }));

export const cartApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCart: builder.query<ServerCart, void>({
      query: () => '/cart',
      transformResponse: normalizeServerCart,
      providesTags: ['Cart'],
    }),
    addCartItem: builder.mutation<
      ServerCart,
      { productId: string; variantId?: string; quantity: number }
    >({
      query: (body) => ({ url: '/cart/items', method: 'POST', body }),
      transformResponse: normalizeServerCart,
      invalidatesTags: ['Cart'],
    }),
    updateCartItem: builder.mutation<ServerCart, { itemId: string; quantity: number }>({
      query: ({ itemId, quantity }) => ({
        url: `/cart/items/${itemId}`,
        method: 'PATCH',
        body: { quantity },
      }),
      transformResponse: normalizeServerCart,
      invalidatesTags: ['Cart'],
    }),
    removeCartItem: builder.mutation<ServerCart, string>({
      query: (itemId) => ({ url: `/cart/items/${itemId}`, method: 'DELETE' }),
      transformResponse: normalizeServerCart,
      invalidatesTags: ['Cart'],
    }),
    clearCartRemote: builder.mutation<{ message?: string }, void>({
      query: () => ({ url: '/cart', method: 'DELETE' }),
      invalidatesTags: ['Cart'],
    }),
  }),
});

export const {
  useGetCartQuery,
  useLazyGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartRemoteMutation,
} = cartApi;
