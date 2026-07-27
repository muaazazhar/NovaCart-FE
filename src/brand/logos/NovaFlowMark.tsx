import { MARK, type MarkProps } from './markShared';

/**
 * NovaFlow mark — shared hex shell + three connected workflow nodes.
 */
export function NovaFlowMark({
  size = 32,
  color = 'currentColor',
  title = 'NovaFlow',
  className,
  ...rest
}: MarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={MARK.viewBox}
      width={size}
      height={size}
      fill="none"
      className={className}
      role={rest['aria-hidden'] ? undefined : 'img'}
      aria-label={rest['aria-hidden'] ? undefined : title}
      {...rest}
    >
      {!rest['aria-hidden'] ? <title>{title}</title> : null}
      <path
        d={MARK.hexPath}
        stroke={color}
        strokeWidth={MARK.strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M12.5 12.5 H19.5 M16 12.5 V19.5"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle
        cx="12.5"
        cy="12.5"
        r="2.1"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
      />
      <circle
        cx="19.5"
        cy="12.5"
        r="2.1"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
      />
      <circle
        cx="16"
        cy="19.5"
        r="2.1"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
      />
    </svg>
  );
}
