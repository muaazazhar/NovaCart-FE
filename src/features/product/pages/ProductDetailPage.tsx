import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Breadcrumb,
  Button,
  InputNumber,
  Rate,
  Select,
  Skeleton,
  Tag,
} from 'antd';
import {
  HeartFilled,
  HeartOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { useCartActions } from '@/features/cart/hooks/useCartActions';
import { toggleWishlist } from '@/features/wishlist/slice/wishlistSlice';
import { useGetProductBySlugQuery, useGetProductsQuery } from '@/features/product/api/productApi';
import { useGetCategoriesQuery } from '@/features/catalog/api/catalogApi';
import { ProductGrid } from '@/shared/components/ui/ProductGrid';
import { PriceTag } from '@/shared/components/ui/PriceTag';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { notify } from '@/shared/components/feedback/notify';
import { ROUTES } from '@/shared/constants';
import type { ProductVariant } from '@/shared/types';
import { formatNumber } from '@/shared/utils/format';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';
import styles from './productDetailPage.module.scss';

export default function ProductDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();
  const { addItem } = useCartActions();

  const {
    data: product,
    isLoading,
    isError,
    refetch,
  } = useGetProductBySlugQuery(slug, { skip: !slug });

  const { data: categories } = useGetCategoriesQuery();

  const categorySlug = useMemo(
    () => categories?.find((category) => category.id === product?.categoryId)?.slug,
    [categories, product?.categoryId],
  );

  const { data: relatedData, isLoading: relatedLoading } = useGetProductsQuery(
    { category: categorySlug, pageSize: 4 },
    { skip: !categorySlug || !product },
  );

  const relatedProducts = useMemo(
    () => (relatedData?.data ?? []).filter((item) => item.id !== product?.id).slice(0, 4),
    [relatedData?.data, product?.id],
  );

  const isWishlisted = useAppSelector((state) =>
    product ? state.wishlist.productIds.includes(product.id) : false,
  );

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const activeVariant = selectedVariant ?? product?.variants[0];
  const displayPrice = activeVariant?.price ?? product?.price ?? 0;
  const displayCompare = activeVariant?.compareAtPrice ?? product?.compareAtPrice;
  const displayStock = activeVariant?.stock ?? product?.stock ?? 0;
  const images = product?.images ?? [];
  const activeImage = images[activeImageIndex] ?? images[0];

  const attributeKeys = useMemo(() => {
    if (!product?.variants.length) return [];
    return Object.keys(product.variants[0].attributes);
  }, [product?.variants]);

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      await addItem({
        productId: product.id,
        variantId: activeVariant?.id,
        quantity,
      });
      notify.success(`${product.name} added to cart`);
    } catch (error) {
      notify.error(getApiErrorMessage(error));
    }
  };

  const handleWishlist = () => {
    if (!product) return;
    dispatch(toggleWishlist(product.id));
    notify.info(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  if (isError) {
    return (
      <div className="container section">
        <ErrorState
          title="Product not found"
          description="This item may have moved or is no longer available."
          onRetry={refetch}
        />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container section">
        <ErrorState
          title="Product unavailable"
          description="We couldn't load this product. Try again or return to the shop."
          onRetry={refetch}
        />
      </div>
    );
  }

  if (isLoading || !product) {
    return (
      <div className="container section">
        <Skeleton active paragraph={{ rows: 2 }} />
        <div className={styles.layout} style={{ marginTop: '2rem' }}>
          <Skeleton.Image active style={{ width: '100%', height: 480 }} />
          <Skeleton active paragraph={{ rows: 8 }} />
        </div>
      </div>
    );
  }

  return (
    <>
      <PageMeta title={product.name} description={product.shortDescription} />

      <div className="container section">
        <Breadcrumb
          items={[
            { title: <Link to={ROUTES.home}>Home</Link> },
            { title: <Link to={ROUTES.products}>Shop</Link> },
            { title: product.name },
          ]}
          style={{ marginBottom: '1.5rem' }}
        />

        <motion.div
          className={styles.layout}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className={styles.gallery}>
            <LazyImage
              src={activeImage}
              alt={product.name}
              loading="eager"
              aspectRatio="4 / 5"
              className={styles.mainImage}
              wrapperClassName={styles.mainImage}
              fit="cover"
            />
            {images.length > 1 ? (
              <div className={styles.thumbnails}>
                {images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setActiveImageIndex(index)}
                    aria-label={`View image ${index + 1}`}
                    aria-current={index === activeImageIndex}
                  >
                    <LazyImage
                      src={image}
                      alt=""
                      className={`${styles.thumbnail}${index === activeImageIndex ? ` ${styles.thumbnailActive}` : ''}`}
                      wrapperClassName={styles.thumbnail}
                      fit="cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className={styles.details}>
            <div>
              <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)' }}>
                {product.name}
              </h1>
              <p className="text-muted" style={{ marginTop: '0.5rem' }}>
                {product.shortDescription}
              </p>
            </div>

            <div className={styles.metaRow}>
              <PriceTag price={displayPrice} compareAtPrice={displayCompare} size="lg" />
              <Rate disabled allowHalf value={product.rating} />
              <span className="text-muted">({formatNumber(product.reviewCount)} reviews)</span>
              <span
                className={`${styles.stockBadge}${displayStock <= 0 ? ` ${styles.stockBadgeOut}` : ''}`}
              >
                {displayStock > 0 ? `${displayStock} in stock` : 'Out of stock'}
              </span>
            </div>

            {attributeKeys.map((attributeKey) => (
              <div key={attributeKey} className={styles.variantGroup}>
                <span className={styles.variantLabel}>{attributeKey}</span>
                <Select
                  value={activeVariant?.attributes[attributeKey]}
                  onChange={(value) => {
                    const match = product.variants.find(
                      (variant) => variant.attributes[attributeKey] === value,
                    );
                    if (match) setSelectedVariant(match);
                  }}
                  options={[
                    ...new Set(
                      product.variants.map(
                        (variant) => variant.attributes[attributeKey],
                      ),
                    ),
                  ].map((value) => ({ label: value, value }))}
                  style={{ maxWidth: 280 }}
                />
              </div>
            ))}

            <div className={styles.actions}>
              <InputNumber
                min={1}
                max={Math.max(displayStock, 1)}
                value={quantity}
                onChange={(value) => setQuantity(value ?? 1)}
                disabled={displayStock <= 0}
              />
              <Button
                type="primary"
                size="large"
                icon={<ShoppingCartOutlined />}
                onClick={handleAddToCart}
                disabled={displayStock <= 0}
              >
                Add to cart
              </Button>
              <Button
                size="large"
                icon={isWishlisted ? <HeartFilled /> : <HeartOutlined />}
                onClick={handleWishlist}
                aria-pressed={isWishlisted}
              >
                {isWishlisted ? 'Saved' : 'Wishlist'}
              </Button>
            </div>

            <div>
              <h2 style={{ fontSize: '1.125rem', marginBottom: '0.75rem' }}>Description</h2>
              <p className={styles.description}>{product.description}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                {product.tags.map((tag) => (
                  <Tag key={tag} color="default">
                    {tag}
                  </Tag>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <section className={`section ${styles.related}`}>
          <h2 className="display-title" style={{ fontSize: '1.75rem', marginBottom: '1.5rem' }}>
            You may also like
          </h2>
          <ProductGrid
            products={relatedProducts}
            isLoading={relatedLoading}
            skeletonCount={4}
          />
        </section>
      </div>
    </>
  );
}
