import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
  className?: string;
}

export const PageHeader = ({
  title,
  description,
  eyebrow,
  actions,
  className = '',
}: PageHeaderProps) => (
  <motion.header
    className={`page-header ${className}`.trim()}
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
  >
    <div className="page-header__content">
      {eyebrow ? <p className="page-header__eyebrow">{eyebrow}</p> : null}
      <h1 className="page-header__title display-title">{title}</h1>
      {description ? (
        <p className="page-header__description">{description}</p>
      ) : null}
    </div>
    {actions ? <div className="page-header__actions">{actions}</div> : null}
  </motion.header>
);
