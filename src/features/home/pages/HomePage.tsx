import { Link } from 'react-router-dom';
import { Button, Skeleton } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useGetFeaturedProductsQuery } from '@/features/product/api/productApi';
import {
  useGetCategoriesQuery,
  useGetCollectionsQuery,
} from '@/features/catalog/api/catalogApi';
import { ProductGrid } from '@/shared/components/ui/ProductGrid';
import { LazyImage } from '@/shared/components/ui/LazyImage';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import { formatNumber } from '@/shared/utils/format';
import styles from './homePage.module.scss';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const {
    data: featuredProducts = [],
    isLoading: featuredLoading,
    isError: featuredError,
    refetch: refetchFeatured,
  } = useGetFeaturedProductsQuery(8);

  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useGetCategoriesQuery();

  const {
    data: collections,
    isLoading: collectionsLoading,
    isError: collectionsError,
    refetch: refetchCollections,
  } = useGetCollectionsQuery();

  const featuredCollection = Array.isArray(collections) ? collections[0] : undefined;
  const topCategories = Array.isArray(categories) ? categories.slice(0, 4) : [];

  return (
    <>
      <PageMeta
        title="Home"
        description="Discover curated essentials, seasonal edits, and everyday objects at NovaCart."
      />

      <section className={styles.heroFullBleed} aria-label="Hero">
        <div className={styles.heroBackdrop} aria-hidden="true" />
        <div className={styles.heroInner}>
          <motion.span
            className={styles.heroBrand}
            {...fadeUp}
            transition={{ duration: 0.5, delay: 0.05 }}
          >
            NovaCart · Novalith Labs
          </motion.span>
          <motion.h1
            className={styles.heroTitle}
            {...fadeUp}
            transition={{ duration: 0.55, delay: 0.12 }}
          >
            Objects worth keeping.
          </motion.h1>
          <motion.p
            className={styles.heroSubtitle}
            {...fadeUp}
            transition={{ duration: 0.55, delay: 0.2 }}
          >
            A calm edit of apparel, home, and travel pieces — chosen for how
            they wear in, not how they shout.
          </motion.p>
          <motion.div
            className={styles.heroActions}
            {...fadeUp}
            transition={{ duration: 0.55, delay: 0.28 }}
          >
            <Link to={ROUTES.products}>
              <Button type="primary" size="large">
                Shop the edit
              </Button>
            </Link>
            <Link to={ROUTES.collections}>
              <Button size="large" ghost style={{ color: '#f8fafc', borderColor: 'rgba(248,250,252,0.45)' }}>
                Explore collections
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="container section">
        <div className={styles.sectionHeader}>
          <h2 className={`${styles.sectionTitle} display-title`}>Featured now</h2>
          <Link to={ROUTES.products}>
            <Button type="link" icon={<ArrowRightOutlined />}>
              View all
            </Button>
          </Link>
        </div>

        {featuredError ? (
          <ErrorState onRetry={refetchFeatured} />
        ) : (
          <ProductGrid
            products={featuredProducts}
            isLoading={featuredLoading}
            skeletonCount={4}
          />
        )}
      </div>

      <div className="container section section--tight">
        <div className={styles.sectionHeader}>
          <h2 className={`${styles.sectionTitle} display-title`}>Shop by category</h2>
          <Link to={ROUTES.categories}>
            <Button type="link" icon={<ArrowRightOutlined />}>
              All categories
            </Button>
          </Link>
        </div>

        {categoriesError ? (
          <ErrorState onRetry={refetchCategories} />
        ) : categoriesLoading ? (
          <div className={styles.categoryStrip}>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={`cat-skeleton-${index}`} className={styles.categoryCard}>
                <Skeleton.Image active style={{ width: '100%', height: '100%' }} />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            className={styles.categoryStrip}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
          >
            {topCategories.map((category) => (
              <Link
                key={category.id}
                to={ROUTES.categoryDetail(category.slug)}
                className={styles.categoryCard}
              >
                <LazyImage
                  src={category.image}
                  alt=""
                  wrapperClassName={styles.categoryImage}
                  fit="cover"
                />
                <div className={styles.categoryOverlay}>
                  <span className={styles.categoryName}>{category.name}</span>
                  <span className={styles.categoryCount}>
                    {formatNumber(category.productCount)} products
                  </span>
                </div>
              </Link>
            ))}
          </motion.div>
        )}
      </div>

      <div className="container section">
        {collectionsError ? (
          <ErrorState onRetry={refetchCollections} />
        ) : collectionsLoading || !featuredCollection ? (
          <div className={styles.collectionTeaser}>
            <Skeleton.Image active style={{ width: '100%', minHeight: 280 }} />
            <div className={styles.collectionBody}>
              <Skeleton active paragraph={{ rows: 3 }} />
            </div>
          </div>
        ) : (
          <motion.article
            className={styles.collectionTeaser}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.collectionMedia}>
              <LazyImage
                src={featuredCollection.coverImage}
                alt={featuredCollection.name}
                wrapperClassName={styles.collectionImage}
                fit="cover"
              />
            </div>
            <div className={styles.collectionBody}>
              <p className={styles.collectionEyebrow}>Featured collection</p>
              <h2 className={`${styles.collectionTitle} display-title`}>
                {featuredCollection.name}
              </h2>
              <p className={styles.collectionDescription}>
                {featuredCollection.description}
              </p>
              <Link to={ROUTES.collectionDetail(featuredCollection.slug)}>
                <Button type="primary" size="large" icon={<ArrowRightOutlined />}>
                  Shop the collection
                </Button>
              </Link>
            </div>
          </motion.article>
        )}
      </div>
    </>
  );
}
