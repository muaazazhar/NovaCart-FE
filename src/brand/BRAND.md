# @novalith/brand

Shared brand system for **Novalith Labs** products:

| Product | Role |
|---------|------|
| Novalith Labs | Parent company |
| NovaCart | Commerce |
| NovaFlow | Workflow |
| NovaHire | Recruiting |

Designed as one ecosystem (Notion / Linear / Stripe / Vercel / Atlassian cohesion).

---

## Geometric logo language

All marks share:

- ViewBox `0 0 32 32`
- Stroke width `1.75`
- Identical rounded hexagon shell
- `stroke-linecap` / `stroke-linejoin` = `round`

| Mark | Meaning |
|------|---------|
| Novalith | Hex + crystalline N facet |
| NovaCart | Hex + geometric shopping bag |
| NovaFlow | Hex + workflow nodes |
| NovaHire | Hex + person / briefcase |

### Assets

```
assets/
  logos/mark/          # SVG marks (color, ink, dark)
  logos/lockup/        # Mark + wordmark
  favicon/             # App icons per product
  loading-*.svg        # Pulsing loading marks
```

---

## Color system

| Token | Hex |
|-------|-----|
| Primary | `#2563EB` |
| Secondary | `#7C3AED` |
| Accent | `#06B6D4` |
| Success | `#10B981` |
| Warning | `#F59E0B` |
| Danger | `#EF4444` |
| Background | `#F8FAFC` |
| Dark Background | `#0F172A` |
| Surface | `#FFFFFF` |
| Dark Surface | `#1E293B` |
| Border | `#E2E8F0` |
| Primary Text | `#0F172A` |
| Secondary Text | `#64748B` |

Use `palette` / `--nl-*` CSS variables. Never hardcode hex in UI.

---

## Typography

| Role | Family |
|------|--------|
| Headings | Manrope |
| Body | Inter |
| Numbers / code | JetBrains Mono |

```ts
import { fontFamilies } from '@novalith/brand';
```

```css
@import '@novalith/brand/css/fonts.css';
@import '@novalith/brand/css/tokens.css';
```

---

## Icons

Lucide React with shared defaults:

```ts
import { ShoppingBag } from 'lucide-react';
import { ICON_DEFAULTS } from '@novalith/brand';

<ShoppingBag {...ICON_DEFAULTS} size={18} />
```

---

## Ant Design v5 themes

```tsx
import { ConfigProvider, theme as antdTheme } from 'antd';
import { lightTheme, darkTheme, cssVariables } from '@novalith/brand';

const isDark = mode === 'dark';

<ConfigProvider
  theme={{
    ... (isDark ? darkTheme : lightTheme),
    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
  }}
>
  ...
</ConfigProvider>
```

Apply CSS vars:

```ts
Object.entries(cssVariables[mode]).forEach(([k, v]) => {
  document.documentElement.style.setProperty(k, v);
});
document.documentElement.setAttribute('data-theme', mode);
```

---

## Design tokens

```ts
import {
  designTokens,
  palette,
  spacing,
  radius,
  shadows,
  motion,
  componentTokens,
} from '@novalith/brand';
```

Includes:

- Spacing scale (4px base)
- Radius scale
- Typography scale
- Shadow scale
- Motion durations / easing
- Button, form, table, modal, card, notification, skeleton, glass tokens

---

## React components

```tsx
import { BrandLogo, LoadingLogo } from '@novalith/brand';

<BrandLogo product="novacart" withWordmark withCompany />
<LoadingLogo product="novacart" fullscreen />
```

---

## Install in a product app

From a sibling repo (file dependency):

```bash
# package.json
"@novalith/brand": "file:../novalith-brand"
```

Or copy `src/brand` into each FE (NovaCart already uses this pattern).

---

## Brand principles

- Modern, minimal, professional, technology-first
- No playful illustrations
- No gradient-heavy UI
- No cartoon icons
- Lots of whitespace, subtle shadows, rounded corners
- Glassmorphism only on chrome (headers / floating panels)
- Light + dark themes from the same token set
