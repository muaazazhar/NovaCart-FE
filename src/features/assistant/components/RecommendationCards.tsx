import { Link } from 'react-router-dom';
import { Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useCartActions } from '@/features/cart/hooks/useCartActions';
import { PriceTag } from '@/shared/components/ui/PriceTag';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { notify } from '@/shared/components/feedback/notify';
import { ROUTES } from '@/shared/constants';
import type { Product } from '@/shared/types';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';
import styles from './assistant.module.scss';

interface RecommendationCardsProps {
  title?: string;
  items: Array<{ product: Product; reason: string }>;
}

export function RecommendationCards({
  title = 'Recommendations',
  items,
}: RecommendationCardsProps) {
  const { addItem } = useCartActions();

  if (!items.length) return null;

  return (
    <div className={styles.recommendations}>
      <p className={styles.blockHeading}>{title}</p>
      <div className={styles.recommendGrid}>
        {items.map(({ product, reason }, index) => (
          <motion.article
            key={product.id}
            className={styles.recommendCard}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, duration: 0.25 }}
          >
            <Link
              to={ROUTES.productDetail(product.slug)}
              className={styles.recommendMedia}
            >
              <LazyImage
                src={product.images[0]}
                alt={product.name}
                wrapperClassName={styles.recommendMediaImage}
                fit="cover"
              />
            </Link>
            <div className={styles.recommendBody}>
              <Link
                to={ROUTES.productDetail(product.slug)}
                className={styles.productName}
              >
                {product.name}
              </Link>
              <p className={styles.recommendReason}>{reason}</p>
              <div className={styles.recommendFooter}>
                <PriceTag price={product.price} size="sm" />
                <Button
                  size="small"
                  type="default"
                  icon={<PlusOutlined />}
                  onClick={() => {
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
                  }}
                >
                  Add
                </Button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
