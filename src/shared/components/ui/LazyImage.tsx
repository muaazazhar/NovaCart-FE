import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
  type ImgHTMLAttributes,
} from 'react';
import styles from './LazyImage.module.scss';

export interface LazyImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'onLoad' | 'onError'> {
  src: string;
  alt: string;
  skeleton?: boolean;
  aspectRatio?: string;
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  fadeIn?: boolean;
  wrapperClassName?: string;
  onLoadComplete?: () => void;
  onLoadError?: () => void;
}

/**
 * Image with native lazy loading + skeleton placeholder until paint.
 */
export function LazyImage({
  src,
  alt,
  skeleton = true,
  aspectRatio,
  fit = 'cover',
  fadeIn = true,
  className = '',
  wrapperClassName = '',
  style,
  loading = 'lazy',
  decoding = 'async',
  onLoadComplete,
  onLoadError,
  ...rest
}: LazyImageProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    setStatus('loading');
  }, [src]);

  const handleLoad = useCallback(() => {
    setStatus('loaded');
    onLoadComplete?.();
  }, [onLoadComplete]);

  const handleError = useCallback(() => {
    setStatus('error');
    onLoadError?.();
  }, [onLoadError]);

  const wrapperStyle: CSSProperties = {
    ...(aspectRatio ? { aspectRatio } : {}),
    ...style,
  };

  return (
    <span
      className={[
        styles.wrap,
        status === 'loading' && skeleton ? styles.loading : '',
        wrapperClassName,
      ]
        .filter(Boolean)
        .join(' ')}
      style={wrapperStyle}
    >
      {status === 'loading' && skeleton ? (
        <span className={styles.skeleton} aria-hidden="true" />
      ) : null}

      {status === 'error' ? (
        <span
          className={styles.fallback}
          role="img"
          aria-label={alt || 'Image unavailable'}
        >
          <span className={styles.fallbackMark} aria-hidden="true" />
        </span>
      ) : (
        <img
          {...rest}
          key={src}
          src={src}
          alt={alt}
          loading={loading}
          decoding={decoding}
          className={[
            styles.image,
            fadeIn ? styles.fade : '',
            status === 'loaded' ? styles.loaded : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          style={{ objectFit: fit }}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
    </span>
  );
}
