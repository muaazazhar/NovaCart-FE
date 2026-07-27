import { MARK, type MarkProps } from './markShared';

/**
 * NovaCart mark — shared hex shell + geometric shopping bag.
 */
export function NovaCartMark({
  size = 32,
  color = 'currentColor',
  title = 'NovaCart',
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
        d="M11.5 14 H20.5 V21.75 C20.5 22.7165 19.7165 23.5 18.75 23.5 H13.25 C12.2835 23.5 11.5 22.7165 11.5 21.75 V14 Z"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M14 14 V12.6 C14 11.4954 14.8954 10.6 16 10.6 C17.1046 10.6 18 11.4954 18 12.6 V14"
        stroke={color}
        strokeWidth={MARK.strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
