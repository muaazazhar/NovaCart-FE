import type { CSSProperties } from 'react';
import { ACTIVE_PRODUCT, PRODUCTS } from '../identity';
import type { ProductId } from '../identity';
import { NovaCartMark } from './NovaCartMark';
import { NovaFlowMark } from './NovaFlowMark';
import { NovaHireMark } from './NovaHireMark';
import { NovalithMark } from './NovalithMark';
import type { MarkProps } from './markShared';

const MARKS = {
  novalith: NovalithMark,
  novacart: NovaCartMark,
  novaflow: NovaFlowMark,
  novahire: NovaHireMark,
} as const;

export interface BrandLogoProps extends MarkProps {
  product?: ProductId;
  /** Show product wordmark beside the mark */
  withWordmark?: boolean;
  /** Optional secondary line under the wordmark */
  withCompany?: boolean;
  gap?: number;
  style?: CSSProperties;
}

export function BrandLogo({
  product = ACTIVE_PRODUCT,
  withWordmark = false,
  withCompany = false,
  size = 28,
  color = 'currentColor',
  gap = 10,
  className,
  style,
  ...markProps
}: BrandLogoProps) {
  const Mark = MARKS[product];
  const identity = PRODUCTS[product];
  const markSize = typeof size === 'number' ? size : 28;

  if (!withWordmark) {
    return (
      <Mark
        size={size}
        color={color}
        title={identity.name}
        className={className}
        {...markProps}
      />
    );
  }

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap,
        color,
        ...style,
      }}
    >
      <Mark
        size={markSize}
        color={color}
        title={identity.name}
        aria-hidden="true"
      />
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span
          style={{
            fontFamily: 'var(--nl-heading-font)',
            fontWeight: 700,
            fontSize: Math.max(14, markSize * 0.55),
            letterSpacing: '-0.02em',
            color: 'inherit',
          }}
        >
          {identity.name}
        </span>
        {withCompany && product !== 'novalith' ? (
          <span
            style={{
              fontFamily: 'var(--nl-body-font)',
              fontSize: Math.max(10, markSize * 0.32),
              fontWeight: 500,
              color: 'var(--nl-muted)',
              marginTop: 2,
            }}
          >
            by Novalith Labs
          </span>
        ) : null}
      </span>
    </span>
  );
}

export {
  NovalithMark,
  NovaCartMark,
  NovaFlowMark,
  NovaHireMark,
};
