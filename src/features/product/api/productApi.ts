import { baseApi } from '@/app/api/baseApi';
import {
  unwrapFeaturedProducts,
  unwrapPaginatedProducts,
  unwrapProduct,
} from '@/shared/api/normalize';
import type { PaginatedResponse, Product, ProductFilters } from '@/shared/types';

const SORT_MAP: Record<string, string> = {
  featured: 'featured',
  'price-asc': 'price',
  'price-desc': 'price',
  rating: 'averageRating',
  newest: 'createdAt',
};

const toQuery = (filters: ProductFilters = {}) => {
  const params = new URLSearchParams();

  if (filters.q) {
    params.set('search', filters.q);
    params.set('q', filters.q);
  }
  if (filters.category) params.set('category', filters.category);
  if (filters.brand) params.set('brand', filters.brand);
  if (filters.collection) params.set('collection', filters.collection);
  if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));
  if (filters.page !== undefined) params.set('page', String(filters.page));
  if (filters.pageSize !== undefined) {
    const limit = Math.min(Math.max(1, Number(filters.pageSize) || 12), 100);
    params.set('limit', String(limit));
    params.set('pageSize', String(limit));
  }
  if (filters.isFeatured !== undefined) {
    params.set('isFeatured', String(filters.isFeatured));
  }
  if (filters.inStock) params.set('inStock', 'true');
  if (filters.tags?.length) {
    filters.tags.forEach((tag) => params.append('tag', tag));
  }

  if (filters.sort) {
    params.set('sort', filters.sort);
    const sortBy = SORT_MAP[filters.sort] ?? filters.sort;
    params.set('sortBy', sortBy);
    if (filters.sort === 'price-desc' || filters.sort === 'newest') {
      params.set('sortOrder', 'desc');
    } else if (filters.sort === 'price-asc' || filters.sort === 'rating') {
      params.set('sortOrder', 'asc');
    }
  }

  const qs = params.toString();
  return qs ? `?${qs}` : '';
};

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<PaginatedResponse<Product>, ProductFilters | void>({
      query: (filters) => `/products${toQuery(filters || {})}`,
      transformResponse: unwrapPaginatedProducts,
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({ type: 'Product' as const, id })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),
    getFeaturedProducts: builder.query<Product[], number | void>({
      query: (limit = 8) => `/products/featured?limit=${limit ?? 8}`,
      transformResponse: unwrapFeaturedProducts,
      providesTags: [{ type: 'Product', id: 'FEATURED' }],
    }),
    getProductBySlug: builder.query<Product, string>({
      query: (slug) => `/products/${slug}`,
      transformResponse: unwrapProduct,
      providesTags: (_result, _error, slug) => [{ type: 'Product', id: slug }],
    }),
    createProduct: builder.mutation<Product, Partial<Product>>({
      query: (body) => ({ url: '/products', method: 'POST', body }),
      transformResponse: unwrapProduct,
      invalidatesTags: [{ type: 'Product', id: 'LIST' }, 'Dashboard'],
    }),
    updateProduct: builder.mutation<
      Product,
      { id: string; data: Partial<Product> }
    >({
      query: ({ id, data }) => ({
        url: `/products/${id}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapProduct,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),
    deleteProduct: builder.mutation<Product | null, string>({
      query: (id) => ({ url: `/products/${id}`, method: 'DELETE' }),
      transformResponse: (response: unknown) => {
        const payload = response as { data?: unknown } | Product | null;
        if (payload == null) return null;
        if (typeof payload === 'object' && 'data' in payload && payload.data == null) {
          return null;
        }
        try {
          return unwrapProduct(response);
        } catch {
          return null;
        }
      },
      invalidatesTags: [{ type: 'Product', id: 'LIST' }, 'Dashboard'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetFeaturedProductsQuery,
  useGetProductBySlugQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productApi;
