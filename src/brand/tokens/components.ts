/**
 * Component-level design tokens — Novalith Labs
 * Use these with Ant Design theme overrides and custom CSS.
 * Never hardcode spacing/radius/colors in UI.
 */

import { palette } from './colors';
import { radius, spacing } from './spacing';
import { fontFamilies, fontSizes, fontWeights } from './typography';
import { motion, shadows } from './shadows';

export const buttonTokens = {
  height: { sm: 32, md: 40, lg: 48 },
  paddingX: { sm: 12, md: 18, lg: 22 },
  radius: radius.sm,
  fontWeight: fontWeights.semibold,
  fontFamily: fontFamilies.body,
  variants: {
    primary: {
      bg: palette.primary,
      bgHover: palette.primaryHover,
      bgActive: palette.primaryActive,
      text: palette.textInverse,
      shadow: shadows.primary,
    },
    secondary: {
      bg: palette.secondarySoft,
      bgHover: 'rgba(124, 58, 237, 0.16)',
      text: palette.secondary,
      border: 'transparent',
    },
    outline: {
      bg: 'transparent',
      border: palette.border,
      text: palette.textPrimary,
      bgHover: palette.background,
    },
    ghost: {
      bg: 'transparent',
      text: palette.textSecondary,
      bgHover: palette.primarySoft,
    },
    danger: {
      bg: palette.danger,
      text: palette.textInverse,
      bgHover: '#DC2626',
    },
  },
} as const;

export const formTokens = {
  controlHeight: 40,
  controlHeightLg: 48,
  controlHeightSm: 32,
  radius: radius.sm,
  paddingX: spacing[3],
  border: palette.border,
  borderHover: palette.primaryHover,
  borderFocus: palette.primary,
  bg: palette.surface,
  labelSize: fontSizes.sm,
  labelWeight: fontWeights.medium,
  helperSize: fontSizes.xs,
  helperColor: palette.textSecondary,
  errorColor: palette.danger,
  focusRing: shadows.focus,
} as const;

export const tableTokens = {
  headerBg: '#F1F5F9',
  headerColor: palette.textSecondary,
  headerWeight: fontWeights.semibold,
  rowHoverBg: 'rgba(37, 99, 235, 0.04)',
  border: palette.border,
  radius: radius.md,
  cellPaddingY: spacing[3],
  cellPaddingX: spacing[4],
  fontSize: fontSizes.sm,
  monoFont: fontFamilies.mono,
} as const;

export const modalTokens = {
  radius: radius.lg,
  padding: spacing[8],
  headerGap: spacing[4],
  mask: 'rgba(15, 23, 42, 0.45)',
  shadow: shadows.xl,
  width: { sm: 420, md: 560, lg: 720 },
} as const;

export const cardTokens = {
  radius: radius.lg,
  padding: spacing[6],
  border: palette.border,
  bg: palette.surface,
  shadow: shadows.sm,
  shadowHover: shadows.md,
  titleSize: fontSizes.lg,
  titleWeight: fontWeights.semibold,
  titleFont: fontFamilies.heading,
} as const;

export const notificationTokens = {
  radius: radius.md,
  padding: spacing[4],
  shadow: shadows.lg,
  iconSize: 18,
  gap: spacing[3],
  success: { accent: palette.success, soft: palette.successSoft },
  warning: { accent: palette.warning, soft: palette.warningSoft },
  danger: { accent: palette.danger, soft: palette.dangerSoft },
  info: { accent: palette.accent, soft: palette.accentSoft },
} as const;

export const skeletonTokens = {
  baseColor: '#E2E8F0',
  highlightColor: '#F1F5F9',
  radius: radius.sm,
  duration: motion.duration.slower,
} as const;

export const glassTokens = {
  /** Use sparingly — headers, floating panels */
  light: {
    bg: palette.surfaceElevatedLight,
    border: palette.glassBorderLight,
    blur: '12px',
  },
  dark: {
    bg: palette.surfaceElevatedDark,
    border: palette.glassBorderDark,
    blur: '14px',
  },
} as const;

export const componentTokens = {
  button: buttonTokens,
  form: formTokens,
  table: tableTokens,
  modal: modalTokens,
  card: cardTokens,
  notification: notificationTokens,
  skeleton: skeletonTokens,
  glass: glassTokens,
} as const;
