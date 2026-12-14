# ShopNekt

> Integrated social-commerce and business marketplace — buy, sell and discover in Tanzania.
> **Parent company: QNEX360** · Framework: Next.js (App Router) + TypeScript + Tailwind CSS · Database target: Supabase PostgreSQL (owner-gated) · Deploy target: Vercel.

ShopNekt unifies e-commerce storefronts, service discovery, social commerce ("Vybe"), group purchasing, flash deals, brand showcase, business messaging, notifications, orders and approvals into one mobile-first marketplace.

---

## Status — Ready for manual upload & backend integration

This project is a **complete V1 codebase** — full architecture, all application routes, and every functional area implemented with honest empty/pending states. It builds and runs (including without Supabase credentials) and is **never** a fabricated data renderer.

**Important:** the live Supabase backend is NOT connected yet (owner-gated). Everything that depends on live data degrades honestly — no fake listings, no fake metrics, no fake payments. Integration is a separate phase (see `docs/BACKEND_INTEGRATION.md`).

---

## Quick start

```bash
# 1. Install dependencies (requires Node >= 22.12.0)
npm install

# 2. (Optional) Configure Supabase — only needed once the backend is live
cp .env.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY / NEXT_PUBLIC_SITE_URL

# 3. Start the dev server
npm run dev

# 4. Open http://localhost:3000
```

The app runs **without any environment variables** — every data-backed area renders an honest pending state.

---

## Scripts

| Command              | Purpose                                                  |
|----------------------|----------------------------------------------------------|
| `npm run dev`        | Local dev server (port 3000)                             |
| `npm run build`      | Production build — verified green                        |
| `npm run start`      | Serve the production build                                |
| `npm run lint`       | ESLint (flat config)                                      |
| `npm run typecheck`  | `tsc --noEmit` (strict)                                   |
| `npm run test`       | Vitest unit tests — 109 passing                           |
| `npm run test:e2e`   | Playwright smoke (desktop + mobile) — CI authoritative     |
| `npm run ci`         | lint + typecheck + test + build (local gate)             |

---

## Architecture (summary)

```
Browser / PWA (Next.js client)
   │ HTTPS
   ▼
Next.js App Router (Vercel)
   ├─ Public/SSR pages (markets, brands, services, legal)
   ├─ Authenticated/dynamic pages (profile, dashboard, orders, settings, admin)
   ├─ Route Handlers / Server Actions (auth, redirects — Zod-validated)
   └─ Repository layer (lib/repositories/) — typed contracts, honest unconfigured states
        │ anon/publishable key (browser-safe), never service-role
        ▼
Supabase (owner-gated) — Postgres + Auth + Storage + RLS
```

- **Data layer:** `lib/repositories/*` — contract-first, environment-aware. Never fabricates.
- **i18n:** `lib/i18n/*` — locale registry (en/sw/ar), RTL for Arabic, honest English fallback.
- **SEO:** `app/sitemap.ts`, `app/robots.ts`, JSON-LD structured data, `lib/seo.ts`.
- **PWA:** `app/manifest.ts`, service worker (`public/sw.js`), offline page, SVG icons.
- **State:** no `localStorage` auth, no client-side secrets, no server state in browser.

Full detail: `docs/ARCHITECTURE.md`.

---

## Environment variables

| Variable                       | Scope        | Required |
|--------------------------------|--------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL`      | Browser (public) | Once backend is live |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser (publishable) | Once backend is live |
| `NEXT_PUBLIC_SITE_URL`          | Browser (public) | Optional — canonical URLs |
| `SUPABASE_SECRET_KEY`           | **Server-only** | Never in browser |
| `SUPABASE_DB_URL`               | **Server-only** | Never in browser |

`.env.example` contains placeholders only — never real credentials. The app **builds and runs with none of these set**.

---

## Routes

| Route                       | Kind      | Notes |
|-----------------------------|-----------|-------|
| `/`                         | Dynamic   | Homepage: brands carousel + Start Selling + 360 AI + Find Services + 4 markets |
| `/login` `/signup`           | Static    | Auth (Supabase, graceful degradation) |
| `/terms` `/privacy`          | Static    | Legal (draft — owner approval pending) |
| `/start-selling`             | Static    | Seller onboarding path selector |
| `/onboarding/products`       | Static    | Product shop wizard |
| `/onboarding/services`       | Static    | Service provider wizard |
| `/dashboard` `/dashboard/analytics` | Dynamic | Seller dashboard (session-aware) |
| `/market` `/market/[4 markets]` | Static | Market hub + 4 market pages |
| `/services` `/services/[slug]` | Dynamic | Find Services + provider profile |
| `/brands`                    | Dynamic   | Brand showcase |
| `/shops/[slug]`              | Dynamic   | Public store (restricted view) |
| `/vybe` `/vybe/new`          | Dynamic   | Vybe feed + composer |
| `/flash-deals`               | Dynamic   | Flash deals |
| `/group-buy` `/group-buy/[id]` | Dynamic | Group buy + detail |
| `/messages` `/messages/[id]` | Dynamic   | Messages inbox + conversation |
| `/notifications`            | Dynamic   | Notification center |
| `/orders` `/orders/[id]`     | Dynamic   | Orders (external payment) |
| `/checkout`                  | Dynamic   | Checkout foundation |
| `/preferred-shops`          | Dynamic   | Favorite shops |
| `/settings`                  | Dynamic   | Account management |
| `/admin`                     | Dynamic   | Admin dashboard (honest access control) |
| `/ai`                        | Static    | 360 AI foundation |
| `/profile`                   | Dynamic   | Session-aware profile |

---

## Deployment (Vercel — owner-approved only)

1. Connect the repo to Vercel (do NOT deploy without owner approval).
2. Set env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
3. Keep the build command / framework defaults or configure per Vercel's project settings — **do not commit env values**.

Details: `docs/BACKEND_INTEGRATION.md`.

---

## What this app is NOT

- No database migrations applied (owner-gated).
- No live services — every data section shows an honest pending state.
- No buyer purchase-payment processing — ShopNekt does NOT hold funds in V1 (external buyer-to-seller payments only; see docs/BACKEND_INTEGRATION.md).
