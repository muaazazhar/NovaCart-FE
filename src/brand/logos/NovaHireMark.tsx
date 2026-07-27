import { MARK, type MarkProps } from './markShared';

/**
 * NovaHire mark — shared hex shell + person / briefcase geometry.
 */
export function NovaHireMark({
  size = 32,
  color = 'currentColor',
  title = 'NovaHire',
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
      {/* Head */}
      <circle
        cx="16"
        cy="10.35"
        r="2"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
      />
      {/* Shoulders */}
      <path
        d="M12.4 16.1 C12.4 14.15 13.95 13 16 13 C18.05 13 19.6 14.15 19.6 16.1"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Briefcase body */}
      <rect
        x="11.4"
        y="17.85"
        width="9.2"
        height="5.6"
        rx="1.1"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
      />
      {/* Briefcase clasp */}
      <path
        d="M16 17.85 V23.45"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}
