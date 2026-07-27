import { motion } from 'framer-motion';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import { useGetCategoriesQuery } from '@/features/catalog/api/catalogApi';
import type { Product } from '@/shared/types';
import type { ChatMessage as ChatMessageType } from '../types';
import { ChatMarkdown } from './ChatMarkdown';
import { ComparisonTable } from './ComparisonTable';
import { ProductChatCard } from './ProductChatCard';
import { RecommendationCards } from './RecommendationCards';
import { TypingIndicator } from './TypingIndicator';
import styles from './assistant.module.scss';

interface ChatMessageProps {
  message: ChatMessageType;
}

const isProduct = (value: Product | undefined): value is Product =>
  Boolean(value);

export function ChatMessageBubble({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const { data: productsData } = useGetProductsQuery({ pageSize: 100 });
  const { data: categories = [] } = useGetCategoriesQuery();
  const products = productsData?.data ?? [];

  const byId = new Map(products.map((product) => [product.id, product]));
  const categoryNames = Object.fromEntries(
    categories.map((category) => [category.id, category.name]),
  );

  return (
    <motion.div
      className={`${styles.messageRow} ${isUser ? styles.messageRowUser : styles.messageRowAssistant}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      {!isUser ? (
        <div className={styles.avatar} aria-hidden="true">
          AI
        </div>
      ) : null}

      <div
        className={`${styles.bubble} ${isUser ? styles.bubbleUser : styles.bubbleAssistant}`}
      >
        {isUser ? (
          <p className={styles.userText}>{message.content}</p>
        ) : (
          <>
            {message.status === 'streaming' && !message.content ? (
              <TypingIndicator />
            ) : (
              <ChatMarkdown content={message.content} />
            )}

            {message.status === 'streaming' && message.content ? (
              <span className={styles.cursor} aria-hidden="true" />
            ) : null}

            {message.blocks.map((block, index) => {
              if (block.type === 'products') {
                const items = block.productIds
                  .map((id) => byId.get(id))
                  .filter(isProduct);
                if (!items.length) return null;
                return (
                  <div
                    key={`${message.id}-products-${index}`}
                    className={styles.blockStack}
                  >
                    {block.title ? (
                      <p className={styles.blockHeading}>{block.title}</p>
                    ) : null}
                    <div className={styles.productStack}>
                      {items.map((product) => (
                        <ProductChatCard key={product.id} product={product} />
                      ))}
                    </div>
                  </div>
                );
              }

              if (block.type === 'comparison') {
                const items = block.productIds
                  .map((id) => byId.get(id))
                  .filter(isProduct);
                return (
                  <ComparisonTable
                    key={`${message.id}-compare-${index}`}
                    title={block.title}
                    products={items}
                    attributes={block.attributes}
                    categoryNames={categoryNames}
                  />
                );
              }

              if (block.type === 'recommendations') {
                const items = block.items.flatMap((item) => {
                  const product = byId.get(item.productId);
                  return product ? [{ product, reason: item.reason }] : [];
                });

                return (
                  <RecommendationCards
                    key={`${message.id}-rec-${index}`}
                    title={block.title}
                    items={items}
                  />
                );
              }

              if (block.type === 'markdown') {
                return (
                  <ChatMarkdown
                    key={`${message.id}-md-${index}`}
                    content={block.content}
                  />
                );
              }

              return null;
            })}
          </>
        )}
      </div>
    </motion.div>
  );
}
