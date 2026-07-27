import { Button } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export const ErrorState = ({
  title = 'Something went wrong',
  description = 'We could not load this content. Please try again.',
  onRetry,
  retryLabel = 'Try again',
  className = '',
}: ErrorStateProps) => (
  <div className={`error-state ${className}`.trim()} role="alert">
    <div className="error-state__icon" aria-hidden="true">
      !
    </div>
    <h2 className="error-state__title">{title}</h2>
    <p className="error-state__description">{description}</p>
    {onRetry ? (
      <Button
        type="primary"
        icon={<ReloadOutlined />}
        onClick={onRetry}
        size="large"
      >
        {retryLabel}
      </Button>
    ) : null}
  </div>
);
