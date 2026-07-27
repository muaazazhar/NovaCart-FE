import type { MouseEvent } from 'react';
import { Rate } from 'antd';
import { HeartFilled, HeartOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { toggleWishlist } from '@/features/wishlist/slice/wishlistSlice';
import { ROUTES } from '@/shared/constants';
import type { Product } from '@/shared/types';
import { calcDiscountPercent, formatNumber } from '@/shared/utils/format';
import { PriceTag } from '@/shared/components/ui/PriceTag';
import { LazyImage } from '@/shared/components/ui/LazyImage';

export interface ProductCardProps {
  product: Product;
  className?: string;
}

export const ProductCard = ({ product, className = '' }: ProductCardProps) => {
  const dispatch = useAppDispatch();
  const isWishlisted = useAppSelector((state) =>
    state.wishlist.productIds.includes(product.id),
  );

  const discount = calcDiscountPercent(product.price, product.compareAtPrice);
  const imageSrc = product.images[0] ?? '/placeholder-product.svg';
  const productHref = ROUTES.productDetail(product.slug);

  const handleWishlistClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dispatch(toggleWishlist(product.id));
  };

  return (
    <motion.article
      className={`product-card ${className}`.trim()}
      whileHover={{ scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
    >
      <Link to={productHref} className="product-card__link">
        <div className="product-card__media">
          <LazyImage
            src={imageSrc}
            alt={product.name}
            className="product-card__image"
            wrapperClassName="product-card__image-wrap"
            aspectRatio="4 / 5"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          {discount !== null ? (
            <span className="product-card__badge">-{discount}%</span>
          ) : null}
          <button
            type="button"
            className={`product-card__wishlist${isWishlisted ? ' product-card__wishlist--active' : ''}`}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            onClick={handleWishlistClick}
          >
            {isWishlisted ? <HeartFilled /> : <HeartOutlined />}
          </button>
        </div>

        <div className="product-card__body">
          <h3 className="product-card__name">{product.name}</h3>
          <PriceTag
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            size="sm"
          />
          <div className="product-card__meta">
            <Rate
              disabled
              allowHalf
              value={product.rating}
              className="product-card__rate"
            />
            <span className="product-card__reviews">
              ({formatNumber(product.reviewCount)})
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
};
