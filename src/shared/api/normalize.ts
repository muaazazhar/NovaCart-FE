import type {
  Address,
  AnalyticsSummary,
  AuthResponse,
  Brand,
  Category,
  Collection,
  Coupon,
  DashboardStats,
  NotificationItem,
  Order,
  OrderItem,
  OrderStatus,
  PaginatedResponse,
  Product,
  ProductVariant,
  User,
  UserRole,
} from '@/shared/types';

type Counted = { _count?: { products?: number } };

type ApiCategory = Omit<Category, 'productCount'> &
  Counted & {
    parentId?: string | null;
    productCount?: number;
  };

type ApiBrand = Omit<Brand, 'productCount'> & Counted & { productCount?: number };

type ApiCollection = Omit<Collection, 'coverImage' | 'productIds'> & {
  image?: string | null;
  coverImage?: string | null;
  products?: Array<{ productId?: string; product?: { id: string } }>;
  productIds?: string[];
};

type ApiProductImage = string | { url?: string };
type ApiProductVariant = Omit<ProductVariant, 'price' | 'compareAtPrice' | 'stock'> & {
  price?: number | string;
  compareAtPrice?: number | string | null;
  stock?: number | string;
};

type ApiProduct = Omit<
  Product,
  'images' | 'price' | 'compareAtPrice' | 'rating' | 'status' | 'featured' | 'variants'
> & {
  images?: ApiProductImage[];
  price?: number | string;
  compareAtPrice?: number | string | null;
  averageRating?: number | string;
  rating?: number | string;
  status?: string;
  isFeatured?: boolean;
  featured?: boolean;
  variants?: ApiProductVariant[];
  category?: { id?: string };
  brand?: { id?: string };
};

type ApiAddress = Omit<Address, 'line1' | 'line2'> & {
  street?: string;
  street2?: string | null;
  line1?: string;
  line2?: string;
};

type ApiOrderItem = {
  productId?: string;
  productName?: string;
  name?: string;
  productImage?: string;
  image?: string;
  variantName?: string;
  quantity?: number | string;
  unitPrice?: number | string;
  totalPrice?: number | string;
  lineTotal?: number | string;
};

type ApiOrder = Omit<Order, 'status' | 'items' | 'shippingAddress' | 'subtotal' | 'shipping' | 'tax' | 'discount' | 'total'> & {
  status?: string;
  items?: ApiOrderItem[];
  shippingAddress?: ApiAddress;
  subtotal?: number | string;
  shipping?: number | string;
  shippingCost?: number | string;
  tax?: number | string;
  discount?: number | string;
  discountAmount?: number | string;
  total?: number | string;
  totalAmount?: number | string;
  paymentMethod?: string;
};

type ApiCoupon = {
  id: string;
  code: string;
  description?: string;
  type?: string;
  discountType?: string;
  value?: number | string;
  minOrderAmount?: number | string;
  maxUses?: number | string;
  usedCount?: number | string;
  usageCount?: number | string;
  startsAt?: string;
  endsAt?: string;
  expiresAt?: string;
  active?: boolean;
  isActive?: boolean;
};

type ApiNotification = {
  id: string;
  title: string;
  message: string;
  type?: string;
  read?: boolean;
  isRead?: boolean;
  createdAt: string;
  href?: string;
  data?: { orderId?: string; productId?: string; href?: string };
};

type ApiUser = Omit<User, 'role'> & {
  role?: UserRole | { id?: string; name?: string } | string;
};

type ApiAuthPayload = {
  user: ApiUser;
  accessToken: string;
  refreshToken: string;
  expiresIn?: number;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === 'object' && !Array.isArray(value));

export const toNumber = (value: unknown, fallback = 0): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
};

const toOptionalNumber = (value: unknown): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  const parsed = toNumber(value, Number.NaN);
  return Number.isFinite(parsed) ? parsed : undefined;
};

/** Maps backend RoleName / FE roles onto the storefront UserRole union. */
const ROLE_ALIASES: Record<string, UserRole> = {
  customer: 'customer',
  admin: 'admin',
  manager: 'manager',
  super_admin: 'admin',
  support: 'manager',
};

export const toUserRole = (role: ApiUser['role']): UserRole => {
  if (!role) return 'customer';
  if (typeof role === 'string') {
    const key = role.trim().toLowerCase().replace(/-/g, '_');
    return ROLE_ALIASES[key] ?? 'customer';
  }
  if (isRecord(role) && typeof role.name === 'string') {
    return toUserRole(role.name);
  }
  return 'customer';
};

/** Read `role` from a JWT access token (no verify; used only for UI hydration). */
export const roleFromAccessToken = (
  token: string | null | undefined,
): UserRole | null => {
  if (!token) return null;
  try {
    const payloadSegment = token.split('.')[1];
    if (!payloadSegment) return null;
    const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { role?: string };
    if (typeof payload.role !== 'string') return null;
    return toUserRole(payload.role);
  } catch {
    return null;
  }
};

export const unwrapList = <T>(response: unknown): T[] => {
  if (Array.isArray(response)) return response;
  if (!isRecord(response)) return [];

  if (Array.isArray(response.data)) return response.data as T[];

  if (isRecord(response.data)) {
    if (Array.isArray(response.data.items)) return response.data.items as T[];
    if (Array.isArray(response.data.data)) return response.data.data as T[];
  }

  if (Array.isArray(response.items)) return response.items as T[];
  if (Array.isArray(response.results)) return response.results as T[];

  return [];
};

export const unwrapItem = <T>(response: unknown): T => {
  if (isRecord(response) && 'data' in response && response.data !== undefined) {
    return response.data as T;
  }
  return response as T;
};

export const unwrapPaginated = <T>(
  response: unknown,
  mapItem: (item: T) => T = (item) => item,
): PaginatedResponse<T> => {
  if (isRecord(response) && Array.isArray(response.data)) {
    const meta = isRecord(response.meta) ? response.meta : {};
    const total = toNumber(meta.total ?? response.total, response.data.length);
    const page = toNumber(meta.page ?? response.page, 1);
    const pageSize = toNumber(
      meta.limit ?? meta.pageSize ?? response.pageSize ?? response.limit,
      response.data.length,
    );
    const totalPages = toNumber(
      meta.totalPages ?? response.totalPages,
      Math.max(1, Math.ceil(total / Math.max(pageSize, 1))),
    );

    return {
      data: (response.data as T[]).map(mapItem),
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  if (Array.isArray(response)) {
    return {
      data: response.map(mapItem),
      total: response.length,
      page: 1,
      pageSize: response.length,
      totalPages: 1,
    };
  }

  return { data: [], total: 0, page: 1, pageSize: 0, totalPages: 1 };
};

export const normalizeCategory = (category: ApiCategory): Category => ({
  id: category.id,
  name: category.name,
  slug: category.slug,
  description: category.description ?? '',
  image: category.image ?? '',
  productCount: category._count?.products ?? category.productCount ?? 0,
  parentId: category.parentId ?? undefined,
});

export const normalizeBrand = (brand: ApiBrand): Brand => ({
  id: brand.id,
  name: brand.name,
  slug: brand.slug,
  description: brand.description ?? '',
  logo: brand.logo ?? '',
  productCount: brand._count?.products ?? brand.productCount ?? 0,
});

export const normalizeCollection = (collection: ApiCollection): Collection => ({
  id: collection.id,
  name: collection.name,
  slug: collection.slug,
  description: collection.description ?? '',
  coverImage: collection.coverImage ?? collection.image ?? '',
  productIds:
    collection.productIds ??
    collection.products
      ?.map((entry) => entry.productId ?? entry.product?.id)
      .filter((id): id is string => Boolean(id)) ??
    [],
});

export const normalizeProductImages = (images: ApiProductImage[] | undefined): string[] => {
  if (!Array.isArray(images)) return [];
  return images
    .map((image) => (typeof image === 'string' ? image : image?.url))
    .filter((url): url is string => Boolean(url));
};

const normalizeVariant = (variant: ApiProductVariant): ProductVariant => ({
  ...variant,
  price: toNumber(variant.price),
  compareAtPrice: toOptionalNumber(variant.compareAtPrice),
  stock: toNumber(variant.stock, 0),
  attributes: variant.attributes ?? {},
});

export const normalizeProduct = (product: ApiProduct): Product => ({
  id: product.id,
  name: product.name,
  slug: product.slug,
  description: product.description ?? '',
  shortDescription: product.shortDescription ?? '',
  price: toNumber(product.price),
  compareAtPrice: toOptionalNumber(product.compareAtPrice),
  images: normalizeProductImages(product.images),
  categoryId: product.categoryId ?? product.category?.id ?? '',
  brandId: product.brandId ?? product.brand?.id ?? '',
  collectionIds: product.collectionIds ?? [],
  tags: product.tags ?? [],
  rating: toNumber(product.averageRating ?? product.rating, 0),
  reviewCount: toNumber(product.reviewCount, 0),
  stock: toNumber(product.stock, 0),
  featured: Boolean(product.isFeatured ?? product.featured),
  status:
    product.status?.toLowerCase() === 'draft'
      ? 'draft'
      : product.status?.toLowerCase() === 'archived'
        ? 'archived'
        : 'active',
  variants: (product.variants ?? []).map(normalizeVariant),
  createdAt: product.createdAt,
  updatedAt: product.updatedAt,
});

export const normalizeAddress = (address: ApiAddress): Address => ({
  id: address.id,
  label: address.label ?? 'Address',
  line1: address.line1 ?? address.street ?? '',
  line2: address.line2 ?? address.street2 ?? undefined,
  city: address.city ?? '',
  state: address.state ?? '',
  postalCode: address.postalCode ?? '',
  country: address.country ?? '',
  isDefault: Boolean(address.isDefault),
});

export const normalizeOrderItem = (item: ApiOrderItem): OrderItem => {
  const unitPrice = toNumber(item.unitPrice);
  const quantity = toNumber(item.quantity, 1);
  return {
    productId: item.productId ?? '',
    productName: item.productName ?? item.name ?? 'Product',
    productImage: item.productImage ?? item.image ?? '',
    variantName: item.variantName,
    quantity,
    unitPrice,
    lineTotal: toNumber(item.lineTotal ?? item.totalPrice, unitPrice * quantity),
  };
};

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

export const normalizeOrderStatus = (status: unknown): OrderStatus => {
  const value = String(status ?? 'pending').toLowerCase() as OrderStatus;
  return ORDER_STATUSES.includes(value) ? value : 'pending';
};

export const normalizeOrder = (order: ApiOrder): Order => ({
  id: order.id,
  orderNumber: order.orderNumber,
  userId: order.userId,
  items: (order.items ?? []).map(normalizeOrderItem),
  status: normalizeOrderStatus(order.status),
  subtotal: toNumber(order.subtotal),
  shipping: toNumber(order.shipping ?? order.shippingCost),
  tax: toNumber(order.tax),
  discount: toNumber(order.discount ?? order.discountAmount),
  total: toNumber(order.total ?? order.totalAmount),
  couponCode: order.couponCode,
  shippingAddress: normalizeAddress(order.shippingAddress ?? ({} as ApiAddress)),
  paymentMethod: order.paymentMethod ?? '',
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

export const normalizeCoupon = (coupon: ApiCoupon): Coupon => {
  const rawType = String(coupon.type ?? coupon.discountType ?? 'percentage').toLowerCase();
  return {
    id: coupon.id,
    code: coupon.code,
    description: coupon.description ?? '',
    type: rawType.includes('fixed') ? 'fixed' : 'percentage',
    value: toNumber(coupon.value),
    minOrderAmount: toOptionalNumber(coupon.minOrderAmount),
    maxUses: toOptionalNumber(coupon.maxUses),
    usedCount: toNumber(coupon.usedCount ?? coupon.usageCount, 0),
    startsAt: coupon.startsAt ?? '',
    endsAt: coupon.endsAt ?? coupon.expiresAt ?? '',
    active: Boolean(coupon.active ?? coupon.isActive ?? true),
  };
};

export const toApiCouponBody = (coupon: Partial<Coupon>): Record<string, unknown> => {
  const body: Record<string, unknown> = {};
  if (coupon.code !== undefined) body.code = coupon.code;
  if (coupon.description !== undefined) body.description = coupon.description;
  if (coupon.type !== undefined) body.discountType = coupon.type.toUpperCase();
  if (coupon.value !== undefined) body.value = coupon.value;
  if (coupon.minOrderAmount !== undefined) body.minOrderAmount = coupon.minOrderAmount;
  if (coupon.maxUses !== undefined) body.maxUses = coupon.maxUses;
  if (coupon.startsAt !== undefined) body.startsAt = coupon.startsAt;
  if (coupon.endsAt !== undefined) body.expiresAt = coupon.endsAt;
  if (coupon.active !== undefined) body.isActive = coupon.active;
  return body;
};

export const normalizeNotification = (item: ApiNotification): NotificationItem => {
  const type = String(item.type ?? 'system').toLowerCase();
  const href =
    item.href ??
    item.data?.href ??
    (item.data?.orderId ? `/orders/${item.data.orderId}` : undefined);

  return {
    id: item.id,
    title: item.title,
    message: item.message,
    type:
      type === 'order' || type === 'promo' || type === 'stock' || type === 'system'
        ? type
        : 'system',
    read: Boolean(item.read ?? item.isRead),
    createdAt: item.createdAt,
    href,
  };
};

export const normalizeUser = (user: ApiUser): User => ({
  id: user.id,
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  avatar: user.avatar,
  phone: user.phone,
  role: toUserRole(user.role),
  createdAt: user.createdAt,
});

export const normalizeAuthResponse = (payload: ApiAuthPayload): AuthResponse => ({
  user: normalizeUser(payload.user),
  accessToken: payload.accessToken,
  refreshToken: payload.refreshToken,
  expiresIn: payload.expiresIn,
});

export const normalizeDashboardStats = (payload: unknown): DashboardStats => {
  const root = unwrapItem<unknown>(payload);
  if (!isRecord(root)) {
    return {
      totalProducts: 0,
      totalOrders: 0,
      totalCustomers: 0,
      totalRevenue: 0,
      pendingOrders: 0,
      lowStockProducts: 0,
      activeCoupons: 0,
      unreadNotifications: 0,
    };
  }

  const kpis = isRecord(root.kpis) ? root.kpis : root;

  return {
    totalProducts: toNumber(kpis.totalProducts),
    totalOrders: toNumber(kpis.totalOrders),
    totalCustomers: toNumber(kpis.totalCustomers ?? kpis.totalUsers),
    totalRevenue: toNumber(kpis.totalRevenue),
    pendingOrders: toNumber(kpis.pendingOrders),
    lowStockProducts: toNumber(
      kpis.lowStockProducts ??
        kpis.lowStockCount ??
        (Array.isArray(root.lowStockProducts) ? root.lowStockProducts.length : 0),
    ),
    activeCoupons: toNumber(kpis.activeCoupons),
    unreadNotifications: toNumber(kpis.unreadNotifications),
  };
};

export const normalizeAnalyticsSummary = (payload: unknown): AnalyticsSummary => {
  const root = unwrapItem<unknown>(payload);

  if (isRecord(root) && Array.isArray(root.salesByDay) && typeof root.revenue === 'number') {
    return root as unknown as AnalyticsSummary;
  }

  const overview = isRecord(root) ? root : {};
  const kpis = isRecord(overview.kpis) ? overview.kpis : {};
  const monthlySales = Array.isArray(overview.monthlySales) ? overview.monthlySales : [];
  const topProducts = Array.isArray(overview.topProducts) ? overview.topProducts : [];
  const salesByStatus = Array.isArray(overview.salesByStatus) ? overview.salesByStatus : [];

  const revenue = toNumber(kpis.totalRevenue);
  const orders = toNumber(kpis.totalOrders);
  const customers = toNumber(kpis.totalCustomers ?? kpis.totalUsers);

  const optionalChange = (value: unknown): number | undefined => {
    if (value === null || value === undefined || value === '') return undefined;
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  };

  return {
    revenue,
    revenueChange: optionalChange(kpis.revenueChange),
    orders,
    ordersChange: optionalChange(kpis.ordersChange),
    customers,
    customersChange: optionalChange(kpis.customersChange),
    conversionRate: toNumber(kpis.conversionRate),
    conversionChange: optionalChange(kpis.conversionChange),
    averageOrderValue: orders > 0 ? revenue / orders : toNumber(kpis.averageOrderValue),
    topProducts: topProducts.map((product, index) => {
      const row = isRecord(product) ? product : {};
      const units = toNumber(row.units ?? row.soldCount);
      const price = toNumber(row.price);
      const revenueValue =
        row.revenue !== undefined && row.revenue !== null
          ? toNumber(row.revenue)
          : price * units;
      return {
        id: String(row.id ?? `top-${index}`),
        name: String(row.name ?? 'Product'),
        revenue: revenueValue,
        units,
      };
    }),
    salesByDay: monthlySales.map((entry, index) => {
      const row = isRecord(entry) ? entry : {};
      return {
        date: String(row.date ?? row.month ?? `period-${index}`),
        revenue: toNumber(row.revenue),
        orders: toNumber(row.orders),
      };
    }),
    // Order status mix — not acquisition channels. Kept under trafficSources for
    // the existing Analytics page shape; the page title was updated to match.
    trafficSources: salesByStatus.map((entry, index) => {
      const row = isRecord(entry) ? entry : {};
      const count = toNumber(
        row.count ??
          (isRecord(row._count) ? row._count.status : undefined) ??
          row.orders,
      );
      const total = salesByStatus.reduce((sum, item) => {
        const itemRow = isRecord(item) ? item : {};
        return (
          sum +
          toNumber(
            itemRow.count ??
              (isRecord(itemRow._count) ? itemRow._count.status : undefined) ??
              itemRow.orders,
          )
        );
      }, 0);
      return {
        source: String(row.status ?? row.source ?? `Status ${index + 1}`)
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/^\w/, (c) => c.toUpperCase()),
        sessions: count,
        share: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    }),
  };
};

export const unwrapPaginatedProducts = (response: unknown): PaginatedResponse<Product> =>
  unwrapPaginated(response, (item) => normalizeProduct(item as ApiProduct));

export const unwrapFeaturedProducts = (response: unknown): Product[] =>
  unwrapList<ApiProduct>(response).map(normalizeProduct);

export const unwrapProduct = (response: unknown): Product =>
  normalizeProduct(unwrapItem<ApiProduct>(response));

export const unwrapCategories = (response: unknown): Category[] =>
  unwrapList<ApiCategory>(response).map(normalizeCategory);

export const unwrapCategory = (response: unknown): Category =>
  normalizeCategory(unwrapItem<ApiCategory>(response));

export const unwrapBrands = (response: unknown): Brand[] =>
  unwrapList<ApiBrand>(response).map(normalizeBrand);

export const unwrapBrand = (response: unknown): Brand =>
  normalizeBrand(unwrapItem<ApiBrand>(response));

export const unwrapCollections = (response: unknown): Collection[] =>
  unwrapList<ApiCollection>(response).map(normalizeCollection);

export const unwrapCollection = (response: unknown): Collection =>
  normalizeCollection(unwrapItem<ApiCollection>(response));

export const unwrapOrders = (response: unknown): PaginatedResponse<Order> =>
  unwrapPaginated(response, (item) => normalizeOrder(item as ApiOrder));

export const unwrapOrder = (response: unknown): Order =>
  normalizeOrder(unwrapItem<ApiOrder>(response));

export const unwrapCoupons = (response: unknown): Coupon[] =>
  unwrapList<ApiCoupon>(response).map(normalizeCoupon);

export const unwrapCoupon = (response: unknown): Coupon =>
  normalizeCoupon(unwrapItem<ApiCoupon>(response));

export const unwrapValidateCoupon = (
  response: unknown,
): { coupon: Coupon; discount: number } => {
  const data = unwrapItem<{
    coupon: ApiCoupon;
    discount?: number | string;
    discountAmount?: number | string;
  }>(response);

  return {
    coupon: normalizeCoupon(data.coupon),
    discount: toNumber(data.discountAmount ?? data.discount),
  };
};

export const unwrapNotifications = (response: unknown): NotificationItem[] =>
  unwrapList<ApiNotification>(response).map(normalizeNotification);

export const unwrapNotification = (response: unknown): NotificationItem =>
  normalizeNotification(unwrapItem<ApiNotification>(response));

export const unwrapUsers = (response: unknown): PaginatedResponse<User> =>
  unwrapPaginated(response, (item) => normalizeUser(item as ApiUser));

export const unwrapUser = (response: unknown): User =>
  normalizeUser(unwrapItem<ApiUser>(response));

export const unwrapAuthResponse = (response: unknown): AuthResponse =>
  normalizeAuthResponse(unwrapItem<ApiAuthPayload>(response));
