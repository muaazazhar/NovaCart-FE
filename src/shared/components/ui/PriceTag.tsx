import { formatCurrency } from '@/shared/utils/format';

export interface PriceTagProps {
  price: number;
  compareAtPrice?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PriceTag = ({
  price,
  compareAtPrice,
  size = 'md',
  className = '',
}: PriceTagProps) => {
  const hasCompare =
    compareAtPrice !== undefined && compareAtPrice > price;

  return (
    <span
      className={`price-tag price-tag--${size} ${className}`.trim()}
      aria-label={
        hasCompare
          ? `Sale price ${formatCurrency(price)}, was ${formatCurrency(compareAtPrice)}`
          : `Price ${formatCurrency(price)}`
      }
    >
      <span className="price-tag__current">{formatCurrency(price)}</span>
      {hasCompare ? (
        <span className="price-tag__compare">
          {formatCurrency(compareAtPrice)}
        </span>
      ) : null}
    </span>
  );
};
