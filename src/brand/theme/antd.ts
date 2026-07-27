import type { ThemeConfig } from 'antd';
import { palette } from '../tokens/colors';
import { radius } from '../tokens/spacing';
import { fontFamilies } from '../tokens/typography';
import { shadows } from '../tokens/shadows';

const sharedToken = {
  fontFamily: fontFamilies.body,
  fontFamilyCode: fontFamilies.mono,
  borderRadius: 12,
  borderRadiusLG: 16,
  borderRadiusSM: 8,
  borderRadiusXS: 4,
  controlHeight: 40,
  controlHeightLG: 48,
  controlHeightSM: 32,
  wireframe: false,
  motionDurationFast: '0.15s',
  motionDurationMid: '0.22s',
  motionDurationSlow: '0.32s',
};

/**
 * Light Ant Design theme — Novalith Labs
 */
export const lightTheme: ThemeConfig = {
  token: {
    ...sharedToken,
    colorPrimary: palette.primary,
    colorInfo: palette.accent,
    colorSuccess: palette.success,
    colorWarning: palette.warning,
    colorError: palette.danger,
    colorTextBase: palette.textPrimary,
    colorTextSecondary: palette.textSecondary,
    colorBgBase: palette.surface,
    colorBgContainer: palette.surface,
    colorBgLayout: palette.background,
    colorBgElevated: palette.surface,
    colorBorder: palette.border,
    colorBorderSecondary: palette.borderSubtle,
    boxShadow: shadows.sm,
    boxShadowSecondary: shadows.md,
    colorLink: palette.primary,
    colorLinkHover: palette.primaryHover,
  },
  components: {
    Button: {
      fontWeight: 600,
      primaryShadow: shadows.primary,
      borderRadius: 10,
      controlHeight: 40,
      paddingContentHorizontal: 18,
    },
    Card: {
      paddingLG: 24,
      borderRadiusLG: 16,
    },
    Input: {
      activeBorderColor: palette.primary,
      hoverBorderColor: palette.primaryHover,
      borderRadius: 10,
      controlHeight: 40,
      paddingBlock: 8,
    },
    Select: {
      borderRadius: 10,
      controlHeight: 40,
    },
    Modal: {
      borderRadiusLG: 16,
      paddingContentHorizontalLG: 28,
    },
    Table: {
      headerBg: '#F1F5F9',
      headerColor: palette.textSecondary,
      rowHoverBg: 'rgba(37, 99, 235, 0.04)',
      borderColor: palette.border,
      borderRadius: 12,
    },
    Notification: {
      borderRadiusLG: 12,
    },
    Message: {
      borderRadiusLG: 10,
    },
    Menu: {
      itemBorderRadius: 10,
      itemMarginInline: 8,
      itemHeight: 40,
    },
    Layout: {
      headerBg: palette.surfaceElevatedLight,
      siderBg: palette.surface,
      bodyBg: palette.background,
      headerHeight: 64,
    },
    Tabs: {
      titleFontSize: 14,
      horizontalItemGutter: 28,
    },
    Tag: {
      borderRadiusSM: 6,
    },
    Drawer: {
      borderRadiusLG: Number.parseInt(radius.xl, 10) || 20,
    },
  },
};

/**
 * Dark Ant Design theme — Novalith Labs
 */
export const darkTheme: ThemeConfig = {
  token: {
    ...sharedToken,
    colorPrimary: '#60A5FA',
    colorInfo: '#22D3EE',
    colorSuccess: '#34D399',
    colorWarning: '#FBBF24',
    colorError: '#F87171',
    colorTextBase: palette.textPrimaryDark,
    colorTextSecondary: palette.textSecondaryDark,
    colorBgBase: palette.surfaceDark,
    colorBgContainer: palette.surfaceDark,
    colorBgLayout: palette.backgroundDark,
    colorBgElevated: '#243247',
    colorBorder: palette.borderDark,
    colorBorderSecondary: '#1E293B',
    boxShadow: shadows.dark.sm,
    boxShadowSecondary: shadows.dark.md,
    colorLink: '#60A5FA',
    colorLinkHover: '#93C5FD',
  },
  components: {
    Button: {
      fontWeight: 600,
      primaryShadow: shadows.dark.primary,
      borderRadius: 10,
    },
    Card: {
      colorBgContainer: palette.surfaceDark,
      paddingLG: 24,
      borderRadiusLG: 16,
    },
    Input: {
      activeBorderColor: '#60A5FA',
      hoverBorderColor: '#93C5FD',
      borderRadius: 10,
    },
    Modal: {
      contentBg: palette.surfaceDark,
      headerBg: palette.surfaceDark,
      borderRadiusLG: 16,
    },
    Table: {
      headerBg: '#243247',
      colorBgContainer: palette.surfaceDark,
      borderColor: palette.borderDark,
      rowHoverBg: 'rgba(96, 165, 250, 0.06)',
    },
    Layout: {
      headerBg: palette.surfaceElevatedDark,
      siderBg: palette.surfaceDark,
      bodyBg: palette.backgroundDark,
    },
    Menu: {
      itemBorderRadius: 10,
      darkItemBg: palette.surfaceDark,
      darkSubMenuItemBg: palette.surfaceDark,
    },
    Notification: {
      colorBgElevated: '#243247',
    },
  },
};
