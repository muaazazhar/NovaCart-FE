export const fontFamilies = {
  heading: '"Manrope", "Segoe UI", system-ui, -apple-system, sans-serif',
  body: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

/** Type scale — rem */
export const fontSizes = {
  xs: '0.75rem', // 12
  sm: '0.875rem', // 14
  base: '1rem', // 16
  md: '1.0625rem', // 17
  lg: '1.125rem', // 18
  xl: '1.25rem', // 20
  '2xl': '1.5rem', // 24
  '3xl': '1.875rem', // 30
  '4xl': '2.25rem', // 36
  '5xl': '3rem', // 48
  '6xl': '3.75rem', // 60
} as const;

export const fontWeights = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
} as const;

export const lineHeights = {
  tight: 1.2,
  snug: 1.35,
  normal: 1.5,
  relaxed: 1.65,
} as const;

export const letterSpacings = {
  tighter: '-0.03em',
  tight: '-0.02em',
  normal: '0',
  wide: '0.04em',
} as const;
