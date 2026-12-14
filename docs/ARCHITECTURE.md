# ShopNekt — Architecture Documentation

| Field | Value |
|---|---|
| Product | ShopNekt V1 |
| Framework | Next.js 16 (App Router) + React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 (design tokens in `app/globals.css`) |
| State | Server components + client islands (no client-state auth) |
| Tests | Vitest + Testing Library; Playwright (CI) |

---

## 1. Layers

```
┌─────────────────────────────────────────────────────────────┐
│  Presentation                                                │
│  app/  (App Router pages)      components/  (UI + layout)    │
├─────────────────────────────────────────────────────────────┤
│  Application logic                                           │
│  lib/auth/  lib/i18n/  lib/seo.ts  lib/utils.ts  lib/site.ts │
├─────────────────────────────────────────────────────────────┤
│  Data access (contracts)                                     │
│  lib/repositories/  →  RepositoryResult<T>  (never fake)      │
├─────────────────────────────────────────────────────────────┤
│  Integrations (owner-gated, not live)                        │
│  lib/supabase/ (config, server, client, admin, middleware)   │
└─────────────────────────────────────────────────────────────┘
```

## 2. Data flow rules

1. Pages (Server Components) read through `lib/repositories/*` — **never** through Supabase directly.
2. Repositories return `RepositoryResult<T>` (`ok` / `unconfigured` / `error`) — they never fabricate data.
3. Client islands read via props or browser clients; no data fetching in the browser.
4. Auth is server-side (`lib/auth/actions.ts` + `app/auth/callback/route.ts`); no `localStorage` auth.
5. All inputs are validated with Zod on the server (`lib/validation.ts`).

## 3. Rendering strategy

| Page type | Strategy |
|---|---|
| Marketing/legal/wizard screens (no backend data) | Static (prerendered) |
| Pages depending on live data (profile, dashboard, orders, messages, …) | Dynamic (`force-dynamic`) |
| Homepage, brands, flash-deals, group-buy, messages, … | Dynamic — live carousels/feeds, never stale |

This follows the Phase A fix: session-dependent routes must not be statically prerendered.

## 4. Business rules enforced in this codebase

- **Money is integer TZS whole units** — `lib/utils.ts` rejects floats/negatives (PRD §9).
- **External buyer-to-seller payments only** — ShopNekt never touches buyer payments in V1 (PRD §6 N).
- **Restricted public views** — public pages read only allow-listed fields (never exact address/geo/PII).
- **No fabricated content** — empty states and pending states are honest; no fake listings, analytics or orders.
- **No dark-blue primary buttons, Inter typography, gradient brand, light theme, no emoji, no localStorage auth** — site-wide (see `app/globals.css` and `lib/constants.ts`).

## 5. Key modules

| Module | Purpose |
|---|---|
| `lib/repositories/*` | Typed data contracts; honest unconfigured states |
| `lib/i18n/*` | Locale registry (en/sw/ar), RTL, honest English fallback, typed dictionary |
| `lib/seo.ts` | Canonical URLs, JSON-LD builders, OpenGraph helpers |
| `lib/validation.ts` | Shared Zod schemas (sign-in, sign-up, terms) |
| `lib/auth/*` | Callback redirect validation (open-redirect fix), server-action auth |
| `lib/site.ts` | Validated site-URL resolution (no silent fallback) |
| `components/markets/market-hub.tsx` | Reusable market page (4 markets) |
| `components/onboarding/wizard.tsx` | Honest multi-step seller onboarding wizard |
| `components/seo/json-ld.tsx` | Server-side JSON-LD renderer |
| `components/pwa/*` | Service worker registration (offline shell) |
| `app/manifest.ts`, `app/sitemap.ts`, `app/robots.ts` | PWA + SEO foundation |

## 6. What is NOT in V1 (by design)

- Database migrations & RLS policies (owner-gated).
- Live search/discovery (bespoke indexes pending).
- Realtime/WebSockets (notifications via polling).
- Push notifications (PWA offline shell only).
- Analytics beyond honest empty states.
- Admin moderation queues (honest access control).
