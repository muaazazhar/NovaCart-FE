import { MARK, type MarkProps } from './markShared';

/**
 * Novalith Labs mark — rounded hex shell + crystalline N facet.
 * Parent geometry for every product mark in the family.
 */
export function NovalithMark({
  size = 32,
  color = 'currentColor',
  title = 'Novalith Labs',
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
      {/* Crystalline N — uprights + diagonal cut */}
      <path
        d="M11 21.25 V10.75 L21 21.25 V10.75"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
