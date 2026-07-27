# NovaCart

Premium React storefront and admin console for a modern eCommerce brand. Built for portfolio demos and production deployment on Vercel.

## Stack

- React 19 + Vite + TypeScript
- Ant Design v5 (Novalith Labs theme)
- Redux Toolkit + RTK Query
- React Router
- React Hook Form + Zod
- Framer Motion
- DayJS
- Lucide React

## Features

**Storefront**
- Auth (login, register, forgot password)
- Home, product listing, product detail
- Search with filters
- Categories, brands, collections
- Cart, wishlist, checkout
- Profile, order history, notifications
- Light / dark mode

**Admin**
- Dashboard + analytics
- Product, order, user, and coupon management
- Store settings

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

App runs at `http://localhost:5173`.

### Demo accounts (mock mode only)

These credentials work only when `VITE_USE_MOCK` is not `false`. They are not seeded on the production API; use **Create an account** against the live backend.

| Role | Email | Password |
|------|-------|----------|
| Customer | `alex@novacart.app` | `NovaCart123!` |
| Admin | `admin@novacart.app` | `NovaCart123!` |
| Manager | `sam@novacart.app` | `NovaCart123!` |

Mock mode is on by default locally (`VITE_USE_MOCK` unset or `true`). Production uses the real API (`VITE_USE_MOCK=false`).

## Environment

| Variable | Description |
|----------|-------------|
| `VITE_APP_NAME` | App display name |
| `VITE_APP_URL` | Public site URL |
| `VITE_API_BASE_URL` | REST API base URL (never hardcode in source) |
| `VITE_USE_MOCK` | `true` = local mock API, `false` = real API |
| `VITE_DEFAULT_THEME` | `light` or `dark` |
| `VITE_SUPPORT_EMAIL` | Support contact shown in UI |
| `VITE_DEV_PORT` | Vite dev server port |

## Scripts

```bash
npm run dev       # development server
npm run build     # typecheck + production build
npm run preview   # preview dist/
npm run lint      # oxlint
```

## Architecture

```
src/
  app/                 # store, router, providers, base API
  brand/               # Novalith Labs identity, tokens, logos, themes
  features/            # feature modules (auth, catalog, cart, admin, …)
  shared/              # UI, hooks, types, utils, constants
  theme/               # re-exports from @/brand (compat)
  mocks/               # demo catalog + mock request handler
  styles/              # global SCSS
```

## Novalith Labs brand system

Shared across NovaCart, NovaFlow, and NovaHire.

| Asset | Location |
|-------|----------|
| Design tokens | `src/brand/tokens/` |
| Ant Design themes | `src/brand/theme/antd.ts` |
| SVG marks (React) | `src/brand/logos/` |
| Static SVGs | `public/brand/logos/` |
| Favicon | `public/favicon.svg` |
| Brand kit preview | `/brand-kit` |

```tsx
import { BrandLogo, LoadingLogo, palette, lightTheme } from '@/brand';
```

Typography: Manrope · Inter · JetBrains Mono. Primary: `#2563EB`.
Full brief: `src/brand/BRAND.md`.


Each feature owns its pages, schemas, and API injections. RTK Query talks to `VITE_API_BASE_URL`, or to the mock handler when mock mode is enabled.

## Routing

| Path | Access |
|------|--------|
| `/`, `/products`, `/search`, … | Public storefront |
| `/login`, `/register` | Auth layout |
| `/checkout`, `/account/*` | Authenticated |
| `/admin/*` | `admin` or `manager` |

## Deploy to Vercel

1. Push the repo to GitHub.
2. Import the project in Vercel (framework: Vite).
3. Set environment variables from `.env.example`.
4. Build command: `npm run build`
5. Output directory: `dist`

`vercel.json` already rewrites all routes to `index.html` for client-side routing.

## AI Shopping Assistant

Floating assistant on the storefront (bottom-right).

**Capabilities**
- Find products
- Compare products
- Answer product questions
- Recommend products
- Suggest cart add-ons

**API**
- Non-stream: `POST ${VITE_API_BASE_URL}/assistant/chat`
- Stream: `POST ${VITE_API_BASE_URL}/assistant/chat/stream` (SSE / JSON lines)
- Conversations: `GET ${VITE_API_BASE_URL}/assistant/conversations`

When `VITE_USE_MOCK=true`, replies stream locally from the catalog mock. Conversation history is stored in the browser.



- Display: Instrument Serif
- UI: Plus Jakarta Sans
- Primary: `#0F766E` (teal)
- Surfaces use soft mist backgrounds, glass headers, and motion on key transitions
- CSS variables switch with `data-theme="light|dark"`

## License

Private / portfolio use.
