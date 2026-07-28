import { Link } from 'react-router-dom';
import { Button, Rate } from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useCartActions } from '@/features/cart/hooks/useCartActions';
import { PriceTag } from '@/shared/components/ui/PriceTag';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { ROUTES } from '@/shared/constants';
import type { Product } from '@/shared/types';
import { notify } from '@/shared/components/feedback/notify';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';
import styles from './assistant.module.scss';

interface ProductChatCardProps {
  product: Product;
}

export function ProductChatCard({ product }: ProductChatCardProps) {
  const { addItem } = useCartActions();

  const handleAdd = () => {
    void (async () => {
      try {
        await addItem({
          productId: product.id,
          variantId: product.variants[0]?.id,
          quantity: 1,
        });
        notify.success(`${product.name} added to cart`);
      } catch (error) {
        notify.error(getApiErrorMessage(error));
      }
    })();
  };

  return (
    <motion.article
      className={styles.productCard}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Link to={ROUTES.productDetail(product.slug)} className={styles.productMedia}>
        <LazyImage
          src={product.images[0]}
          alt={product.name}
          wrapperClassName={styles.productMediaImage}
          fit="cover"
        />
      </Link>
      <div className={styles.productBody}>
        <Link to={ROUTES.productDetail(product.slug)} className={styles.productName}>
          {product.name}
        </Link>
        <p className={styles.productDesc}>{product.shortDescription}</p>
        <div className={styles.productMeta}>
          <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} size="sm" />
          <Rate disabled allowHalf value={product.rating} style={{ fontSize: 12 }} />
        </div>
        <Button
          type="primary"
          size="small"
          icon={<ShoppingCartOutlined />}
          onClick={handleAdd}
          disabled={product.stock <= 0}
        >
          Add to cart
        </Button>
      </div>
    </motion.article>
  );
}
