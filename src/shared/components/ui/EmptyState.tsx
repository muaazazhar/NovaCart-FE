import type { ReactNode } from 'react';
import { Button } from 'antd';
import { Link } from 'react-router-dom';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  className?: string;
}

export const EmptyState = ({
  icon,
  title,
  description,
  ctaLabel,
  ctaHref,
  onCtaClick,
  className = '',
}: EmptyStateProps) => (
  <div className={`empty-state ${className}`.trim()}>
    <div className="empty-state__icon" aria-hidden="true">
      {icon}
    </div>
    <h2 className="empty-state__title">{title}</h2>
    {description ? (
      <p className="empty-state__description">{description}</p>
    ) : null}
    {ctaLabel && (ctaHref || onCtaClick) ? (
      ctaHref ? (
        <Link to={ctaHref}>
          <Button type="primary" size="large">
            {ctaLabel}
          </Button>
        </Link>
      ) : (
        <Button type="primary" size="large" onClick={onCtaClick}>
          {ctaLabel}
        </Button>
      )
    ) : null}
  </div>
);
