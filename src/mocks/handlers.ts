import type {
  AuthResponse,
  Coupon,
  Order,
  PaginatedResponse,
  Product,
  ProductFilters,
  User,
} from '@/shared/types';
import { sleep } from '@/shared/utils/format';
import {
  DEMO_CREDENTIALS,
  mockAnalytics,
  mockBrands,
  mockCategories,
  mockCollections,
  mockCoupons,
  mockDashboardStats,
  mockNotifications,
  mockOrders,
  mockProducts,
  mockUsers,
} from './data';
import { generateAssistantReply } from '@/features/assistant/utils/generateReply';

type MockRequest = {
  url: string;
  method: string;
  body?: unknown;
};

const delay = () => sleep(280 + Math.random() * 220);

const parseUrl = (url: string) => {
  const [path, query = ''] = url.replace(/^\//, '').split('?');
  const params = Object.fromEntries(new URLSearchParams(query));
  return { path: path.replace(/\/$/, ''), params };
};

const paginate = <T>(
  items: T[],
  page = 1,
  pageSize = 12,
): PaginatedResponse<T> => {
  const start = (page - 1) * pageSize;
  const data = items.slice(start, start + pageSize);
  return {
    data,
    total: items.length,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
  };
};

type MockCartLine = {
  id: string;
  productId: string;
  variantId?: string;
  quantity: number;
  product: Product;
  variant?: Product['variants'][number];
  unitPrice: number;
  lineTotal: number;
};

let mockCartItems: MockCartLine[] = [];

const summarizeMockCart = () => {
  const items = mockCartItems.map((item) => ({
    ...item,
    unitPrice: item.unitPrice,
    lineTotal: item.unitPrice * item.quantity,
  }));
  return {
    id: 'mock-cart',
    items,
    summary: {
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
    },
  };
};

const filterProducts = (filters: ProductFilters): Product[] => {
  let result = [...mockProducts];

  if (filters.q) {
    const q = filters.q.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.includes(q)),
    );
  }

  if (filters.category) {
    const category = mockCategories.find(
      (c) => c.slug === filters.category || c.id === filters.category,
    );
    if (category) {
      result = result.filter((p) => p.categoryId === category.id);
    }
  }

  if (filters.brand) {
    const brand = mockBrands.find(
      (b) => b.slug === filters.brand || b.id === filters.brand,
    );
    if (brand) {
      result = result.filter((p) => p.brandId === brand.id);
    }
  }

  if (filters.collection) {
    const collection = mockCollections.find(
      (c) => c.slug === filters.collection || c.id === filters.collection,
    );
    if (collection) {
      result = result.filter((p) => collection.productIds.includes(p.id));
    }
  }

  if (filters.minPrice != null) {
    result = result.filter((p) => p.price >= filters.minPrice!);
  }

  if (filters.maxPrice != null) {
    result = result.filter((p) => p.price <= filters.maxPrice!);
  }

  if (filters.inStock) {
    result = result.filter((p) => p.stock > 0);
  }

  if (filters.isFeatured) {
    result = result.filter((p) => p.featured);
  }

  if (filters.tags?.length) {
    result = result.filter((p) =>
      filters.tags!.every((tag) => p.tags.includes(tag)),
    );
  }

  switch (filters.sort) {
    case 'price-asc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      result.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      break;
    default:
      result.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return result;
};

const issueTokens = (user: User): AuthResponse => ({
  accessToken: `mock-access.${user.id}.${Date.now()}`,
  refreshToken: `mock-refresh.${user.id}.${Date.now()}`,
  user,
});

export async function handleMockRequest({
  url,
  method,
  body,
}: MockRequest): Promise<unknown> {
  await delay();
  const { path, params } = parseUrl(url);
  const upper = method.toUpperCase();

  if (path === 'auth/login' && upper === 'POST') {
    const { email, password } = body as { email: string; password: string };
    const match = Object.values(DEMO_CREDENTIALS).find((c) => c.email === email);
    if (!match || match.password !== password) {
      throw { status: 401, data: { message: 'Invalid email or password' } };
    }
    const user = mockUsers.find((u) => u.email === email);
    if (!user) {
      throw { status: 401, data: { message: 'Invalid email or password' } };
    }
    return issueTokens(user);
  }

  if (path === 'auth/register' && upper === 'POST') {
    const payload = body as {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
    };
    if (mockUsers.some((u) => u.email === payload.email)) {
      throw { status: 409, data: { message: 'Email already registered' } };
    }
    const user: User = {
      id: `user-${Date.now()}`,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      role: 'customer',
      createdAt: new Date().toISOString(),
    };
    mockUsers.push(user);
    return issueTokens(user);
  }

  if (path === 'auth/me' && upper === 'GET') {
    return mockUsers[0];
  }

  if (path === 'products' && upper === 'GET') {
    const filters: ProductFilters = {
      q: params.q || params.search,
      category: params.category,
      brand: params.brand,
      collection: params.collection,
      minPrice: params.minPrice ? Number(params.minPrice) : undefined,
      maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
      sort: params.sort as ProductFilters['sort'],
      page: params.page ? Number(params.page) : 1,
      pageSize: params.limit
        ? Number(params.limit)
        : params.pageSize
          ? Number(params.pageSize)
          : 12,
      inStock: params.inStock === 'true',
      isFeatured: params.isFeatured === 'true' ? true : undefined,
    };
    return paginate(filterProducts(filters), filters.page, filters.pageSize);
  }

  if (path === 'products/featured' && upper === 'GET') {
    const limit = params.limit ? Number(params.limit) : 8;
    return mockProducts.filter((p) => p.featured).slice(0, limit);
  }

  if (path.startsWith('products/') && upper === 'GET') {
    const slug = path.replace('products/', '');
    const product = mockProducts.find((p) => p.slug === slug || p.id === slug);
    if (!product) {
      throw { status: 404, data: { message: 'Product not found' } };
    }
    return product;
  }

  if (path === 'products' && upper === 'POST') {
    const payload = body as Partial<Product>;
    const product: Product = {
      id: `prod-${Date.now()}`,
      name: payload.name || 'Untitled product',
      slug: payload.slug || `product-${Date.now()}`,
      description: payload.description || '',
      shortDescription: payload.shortDescription || '',
      price: payload.price || 0,
      compareAtPrice: payload.compareAtPrice,
      images: payload.images?.length
        ? payload.images
        : [mockProducts[0].images[0]],
      categoryId: payload.categoryId || mockCategories[0].id,
      brandId: payload.brandId || mockBrands[0].id,
      collectionIds: payload.collectionIds || [],
      tags: payload.tags || [],
      rating: 0,
      reviewCount: 0,
      stock: payload.stock || 0,
      featured: Boolean(payload.featured),
      status: payload.status || 'draft',
      variants: payload.variants || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockProducts.unshift(product);
    return product;
  }

  if (path.startsWith('products/') && upper === 'PATCH') {
    const id = path.replace('products/', '');
    const index = mockProducts.findIndex((p) => p.id === id);
    if (index < 0) {
      throw { status: 404, data: { message: 'Product not found' } };
    }
    mockProducts[index] = {
      ...mockProducts[index],
      ...(body as Partial<Product>),
      updatedAt: new Date().toISOString(),
    };
    return mockProducts[index];
  }

  if (path.startsWith('products/') && upper === 'DELETE') {
    const id = path.replace('products/', '');
    const index = mockProducts.findIndex((p) => p.id === id);
    if (index < 0) {
      throw { status: 404, data: { message: 'Product not found' } };
    }
    const [removed] = mockProducts.splice(index, 1);
    return removed;
  }

  if (path === 'categories' && upper === 'GET') return mockCategories;

  if (path.startsWith('categories/') && upper === 'GET') {
    const slug = path.replace('categories/', '');
    const category = mockCategories.find(
      (c) => c.slug === slug || c.id === slug,
    );
    if (!category) throw { status: 404, data: { message: 'Category not found' } };
    return category;
  }

  if (path === 'brands' && upper === 'GET') return mockBrands;

  if (path.startsWith('brands/') && upper === 'GET') {
    const slug = path.replace('brands/', '');
    const brand = mockBrands.find((b) => b.slug === slug || b.id === slug);
    if (!brand) throw { status: 404, data: { message: 'Brand not found' } };
    return brand;
  }

  if (path === 'collections' && upper === 'GET') return mockCollections;

  if (path.startsWith('collections/') && upper === 'GET') {
    const slug = path.replace('collections/', '');
    const collection = mockCollections.find(
      (c) => c.slug === slug || c.id === slug,
    );
    if (!collection) {
      throw { status: 404, data: { message: 'Collection not found' } };
    }
    return collection;
  }

  if (path === 'orders' && upper === 'GET') {
    const userId = params.userId;
    const items = userId
      ? mockOrders.filter((o) => o.userId === userId)
      : [...mockOrders];
    return paginate(
      items,
      Number(params.page) || 1,
      Number(params.limit || params.pageSize) || 20,
    );
  }

  if (path === 'cart' && upper === 'GET') {
    return { message: 'Cart retrieved', data: summarizeMockCart() };
  }

  if (path === 'cart/items' && upper === 'POST') {
    const payload = body as {
      productId: string;
      variantId?: string;
      quantity?: number;
    };
    const product = mockProducts.find((p) => p.id === payload.productId);
    if (!product) throw { status: 404, data: { message: 'Product not found' } };
    const quantity = Math.max(1, Number(payload.quantity) || 1);
    const variant = payload.variantId
      ? product.variants.find((v) => v.id === payload.variantId)
      : undefined;
    const existing = mockCartItems.find(
      (item) =>
        item.productId === payload.productId &&
        item.variantId === payload.variantId,
    );
    if (existing) {
      existing.quantity += quantity;
    } else {
      const unitPrice = variant?.price ?? product.price;
      mockCartItems.unshift({
        id: `cart-item-${Date.now()}`,
        productId: product.id,
        variantId: payload.variantId,
        quantity,
        product,
        variant,
        unitPrice,
        lineTotal: unitPrice * quantity,
      });
    }
    return { message: 'Cart updated', data: summarizeMockCart() };
  }

  if (path.startsWith('cart/items/') && upper === 'PATCH') {
    const itemId = path.replace('cart/items/', '');
    const quantity = Math.max(1, Number((body as { quantity?: number }).quantity) || 1);
    const item = mockCartItems.find((entry) => entry.id === itemId);
    if (!item) throw { status: 404, data: { message: 'Cart item not found' } };
    item.quantity = quantity;
    return { message: 'Cart updated', data: summarizeMockCart() };
  }

  if (path.startsWith('cart/items/') && upper === 'DELETE') {
    const itemId = path.replace('cart/items/', '');
    mockCartItems = mockCartItems.filter((entry) => entry.id !== itemId);
    return { message: 'Cart updated', data: summarizeMockCart() };
  }

  if (path === 'cart' && upper === 'DELETE') {
    mockCartItems = [];
    return { message: 'Cart cleared', data: null };
  }

  if (path === 'addresses' && upper === 'POST') {
    const payload = body as Record<string, unknown>;
    return {
      message: 'Address created',
      data: {
        id: `addr-${Date.now()}`,
        ...payload,
      },
    };
  }

  if (path.startsWith('orders/') && upper === 'GET') {
    const id = path.replace('orders/', '');
    const order = mockOrders.find((o) => o.id === id || o.orderNumber === id);
    if (!order) throw { status: 404, data: { message: 'Order not found' } };
    return order;
  }

  if (path === 'orders' && upper === 'POST') {
    const payload = body as {
      shippingAddressId?: string;
      billingAddressId?: string;
      paymentMethod?: string;
      couponCode?: string;
      userId?: string;
      items?: Order['items'];
      subtotal?: number;
      shipping?: number;
      tax?: number;
      discount?: number;
      total?: number;
      shippingAddress?: Order['shippingAddress'];
    };

    const lines =
      payload.items ??
      mockCartItems.map((item) => ({
        productId: item.productId,
        productName: item.product.name,
        productImage: item.product.images[0] ?? '',
        variantName: item.variant?.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.unitPrice * item.quantity,
      }));

    const subtotal =
      payload.subtotal ??
      lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const shipping = payload.shipping ?? (subtotal >= 100 ? 0 : 12);
    const discount = payload.discount ?? 0;
    const tax = payload.tax ?? (subtotal - discount) * 0.08;
    const total = payload.total ?? subtotal - discount + shipping + tax;

    const order: Order = {
      id: `order-${Date.now()}`,
      orderNumber: `NC-${10000 + mockOrders.length + 1}`,
      userId: payload.userId ?? mockUsers[0]?.id ?? 'user-1',
      items: lines,
      status: 'pending',
      subtotal,
      shipping,
      tax,
      discount,
      total,
      couponCode: payload.couponCode,
      shippingAddress: payload.shippingAddress ?? {
        id: payload.shippingAddressId ?? `addr-${Date.now()}`,
        label: 'Shipping',
        line1: '123 Market St',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94105',
        country: 'United States',
        isDefault: true,
      },
      paymentMethod: payload.paymentMethod ?? 'CARD',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockOrders.unshift(order);
    mockCartItems = [];
    return order;
  }

  if (path.startsWith('orders/') && upper === 'PATCH') {
    const id = path.replace('orders/', '').replace(/\/status$/, '');
    const index = mockOrders.findIndex((o) => o.id === id);
    if (index < 0) throw { status: 404, data: { message: 'Order not found' } };
    const payload = body as Partial<Order> & { status?: string };
    mockOrders[index] = {
      ...mockOrders[index],
      ...payload,
      status: payload.status
        ? (String(payload.status).toLowerCase() as Order['status'])
        : mockOrders[index].status,
      updatedAt: new Date().toISOString(),
    };
    return mockOrders[index];
  }

  if (path === 'coupons' && upper === 'GET') return mockCoupons;

  if (path === 'coupons/validate' && upper === 'POST') {
    const payload = body as { code: string; subtotal?: number; orderAmount?: number };
    const orderAmount = payload.orderAmount ?? payload.subtotal ?? 0;
    const coupon = mockCoupons.find(
      (c) => c.code.toLowerCase() === payload.code.toLowerCase() && c.active,
    );
    if (!coupon) {
      throw { status: 404, data: { message: 'Coupon not found or inactive' } };
    }
    if (coupon.minOrderAmount && orderAmount < coupon.minOrderAmount) {
      throw {
        status: 400,
        data: {
          message: `Minimum order of $${coupon.minOrderAmount} required`,
        },
      };
    }
    const discount =
      coupon.type === 'percentage'
        ? (orderAmount * coupon.value) / 100
        : coupon.value;
    return { coupon, discount: Math.min(discount, orderAmount) };
  }

  if (path === 'coupons' && upper === 'POST') {
    const payload = body as Record<string, unknown>;
    const coupon: Coupon = {
      id: `coupon-${Date.now()}`,
      code: String(payload.code ?? ''),
      description: String(payload.description ?? ''),
      type: String(payload.discountType ?? payload.type ?? 'percentage')
        .toLowerCase()
        .includes('fixed')
        ? 'fixed'
        : 'percentage',
      value: Number(payload.value ?? 0),
      minOrderAmount: payload.minOrderAmount as number | undefined,
      maxUses: payload.maxUses as number | undefined,
      usedCount: 0,
      startsAt: String(payload.startsAt ?? new Date().toISOString()),
      endsAt: String(payload.expiresAt ?? payload.endsAt ?? new Date().toISOString()),
      active: Boolean(payload.isActive ?? payload.active ?? true),
    };
    mockCoupons.unshift(coupon);
    return coupon;
  }

  if (path.startsWith('coupons/') && upper === 'PATCH') {
    const id = path.replace('coupons/', '');
    const index = mockCoupons.findIndex((c) => c.id === id);
    if (index < 0) throw { status: 404, data: { message: 'Coupon not found' } };
    const payload = body as Record<string, unknown>;
    const next: Partial<Coupon> = {};
    if (payload.code !== undefined) next.code = String(payload.code);
    if (payload.description !== undefined) next.description = String(payload.description);
    if (payload.discountType !== undefined || payload.type !== undefined) {
      next.type = String(payload.discountType ?? payload.type)
        .toLowerCase()
        .includes('fixed')
        ? 'fixed'
        : 'percentage';
    }
    if (payload.value !== undefined) next.value = Number(payload.value);
    if (payload.minOrderAmount !== undefined) {
      next.minOrderAmount = Number(payload.minOrderAmount);
    }
    if (payload.maxUses !== undefined) next.maxUses = Number(payload.maxUses);
    if (payload.startsAt !== undefined) next.startsAt = String(payload.startsAt);
    if (payload.expiresAt !== undefined || payload.endsAt !== undefined) {
      next.endsAt = String(payload.expiresAt ?? payload.endsAt);
    }
    if (payload.isActive !== undefined || payload.active !== undefined) {
      next.active = Boolean(payload.isActive ?? payload.active);
    }
    mockCoupons[index] = { ...mockCoupons[index], ...next };
    return mockCoupons[index];
  }

  if (path.startsWith('coupons/') && upper === 'DELETE') {
    const id = path.replace('coupons/', '');
    const index = mockCoupons.findIndex((c) => c.id === id);
    if (index < 0) throw { status: 404, data: { message: 'Coupon not found' } };
    return mockCoupons.splice(index, 1)[0];
  }

  if (path === 'users' && upper === 'GET') {
    return paginate(
      mockUsers,
      Number(params.page) || 1,
      Number(params.limit || params.pageSize) || 20,
    );
  }

  if (path.startsWith('users/') && upper === 'PATCH') {
    const id = path.replace('users/', '');
    const index = mockUsers.findIndex((u) => u.id === id);
    if (index < 0) throw { status: 404, data: { message: 'User not found' } };
    mockUsers[index] = { ...mockUsers[index], ...(body as Partial<User>) };
    return mockUsers[index];
  }

  if (path === 'notifications' && upper === 'GET') return mockNotifications;

  if (path === 'notifications/read-all' && upper === 'POST') {
    mockNotifications.forEach((n) => {
      n.read = true;
    });
    return mockNotifications;
  }

  if (
    path.startsWith('notifications/') &&
    path.endsWith('/read') &&
    (upper === 'POST' || upper === 'PATCH')
  ) {
    const id = path.replace('notifications/', '').replace('/read', '');
    const notification = mockNotifications.find((n) => n.id === id);
    if (!notification) {
      throw { status: 404, data: { message: 'Notification not found' } };
    }
    notification.read = true;
    return notification;
  }

  if (path === 'dashboard/overview' && upper === 'GET') {
    return {
      kpis: {
        ...mockDashboardStats,
        totalUsers: mockDashboardStats.totalCustomers,
        lowStockCount: mockDashboardStats.lowStockProducts,
        revenueChange: mockAnalytics.revenueChange,
        ordersChange: mockAnalytics.ordersChange,
        customersChange: mockAnalytics.customersChange,
        conversionRate: mockAnalytics.conversionRate,
        conversionChange: mockAnalytics.conversionChange,
        averageOrderValue: mockAnalytics.averageOrderValue,
      },
      topProducts: mockAnalytics.topProducts,
      monthlySales: mockAnalytics.salesByDay,
      salesByStatus: mockAnalytics.trafficSources.map((source) => ({
        status: source.source,
        count: source.sessions,
      })),
      recentOrders: mockOrders.slice(0, 5),
      lowStockProducts: mockProducts.filter((p) => p.stock < 25).slice(0, 6),
    };
  }

  if (path === 'analytics/summary' && upper === 'GET') return mockAnalytics;
  if (path === 'dashboard/stats' && upper === 'GET') return mockDashboardStats;

  if ((path === 'ai/chat' || path === 'assistant/chat') && upper === 'POST') {
    const payload = body as {
      message: string;
      conversationId?: string;
      cartProductIds?: string[];
      stream?: boolean;
    };
    const reply = generateAssistantReply({
      products: mockProducts,
      request: payload,
    });
    return {
      conversationId: payload.conversationId || `conv-${Date.now()}`,
      title: reply.title,
      message: {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: reply.content,
        blocks: reply.blocks,
        createdAt: new Date().toISOString(),
        status: 'complete',
        intent: reply.intent,
      },
    };
  }

  if (path === 'assistant/conversations' && upper === 'GET') {
    return [];
  }

  throw {
    status: 404,
    data: { message: `Mock route not found: ${upper} ${path}` },
  };
}
