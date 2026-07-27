import { motion } from 'framer-motion';
import { ACTIVE_PRODUCT, PRODUCTS } from '../identity';
import type { ProductId } from '../identity';
import { BrandLogo } from '../logos/BrandLogo';
import { palette } from '../tokens/colors';

export interface LoadingLogoProps {
  product?: ProductId;
  size?: number;
  label?: string;
  fullscreen?: boolean;
}

/**
 * Branded loading state — pulsing mark + Manrope wordmark.
 */
export function LoadingLogo({
  product = ACTIVE_PRODUCT,
  size = 40,
  label,
  fullscreen = false,
}: LoadingLogoProps) {
  const name = PRODUCTS[product].name;
  const content = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
      }}
      role="status"
      aria-live="polite"
      aria-label={label || `Loading ${name}`}
    >
      <motion.div
        animate={{
          scale: [1, 1.04, 1],
          opacity: [0.7, 1, 0.7],
        }}
        transition={{
          duration: 1.4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <BrandLogo product={product} size={size} color={palette.primary} />
      </motion.div>
      <span
        style={{
          fontFamily: 'var(--nl-heading-font)',
          fontWeight: 600,
          fontSize: 14,
          letterSpacing: '-0.01em',
          color: 'var(--nl-muted)',
        }}
      >
        {label || name}
      </span>
    </div>
  );

  if (!fullscreen) return content;

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'var(--nl-bg)',
      }}
    >
      {content}
    </div>
  );
}
