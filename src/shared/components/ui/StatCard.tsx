import type { ReactNode } from 'react';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { formatPercent } from '@/shared/utils/format';

export interface StatCardProps {
  label: string;
  value: string | number;
  change: number;
  icon: ReactNode;
  className?: string;
}

export const StatCard = ({
  label,
  value,
  change,
  icon,
  className = '',
}: StatCardProps) => {
  const isPositive = change >= 0;
  const changeLabel = `${isPositive ? '+' : ''}${formatPercent(change)}`;

  return (
    <motion.div
      className={`stat-card glass ${className}`.trim()}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="stat-card__header">
        <span className="stat-card__label">{label}</span>
        <span className="stat-card__icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <p className="stat-card__value">{value}</p>
      <p
        className={`stat-card__change${isPositive ? ' stat-card__change--up' : ' stat-card__change--down'}`}
      >
        {isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
        <span>{changeLabel}</span>
        <span className="stat-card__change-caption">vs last period</span>
      </p>
    </motion.div>
  );
};
