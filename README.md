# ShopNekt

> Social commerce & business marketplace for Tanzania — buy, sell and discover.
> V1: Next.js App Router + TypeScript + Supabase (PG17) + Vercel.
> Owner: QNEX360.

## Status (Phase 1 — Technical Foundation)

This branch (`arena/19d4ae66-shopnekt`) contains the **Phase 1** technical foundation
**plus the reference-design UI rebuild** (2026-12-14):

- Next.js 16 + React 19 + TypeScript (strict) scaffold — production build passes.
- Tailwind CSS v4 design-system theme (brand gradient `#E6007A → #6A0DAD`, light theme).
- Layout shell (TopBar, 6-item bottom nav, Footer, AppShell) with responsive behaviour.
- Auth architecture — sign-in/sign-up server actions + callback route; **gracefully
  degrades** when Supabase env vars are unset (no crash, no fake data).
- Supabase client architecture (browser/server/middleware/admin) — **not linked to
  any project** (see Supabase status below).
- Shared validation (zod), shared constants, shared TZS utilities.
- Vitest + Testing Library unit tests — 48 passing.
- Dedicated e2e smoke spec (Playwright) — **not yet executed** (see blockers).
- Migration preparation (structure + plan only — **no migrations applied**).
- Error / loading / not-found states.

## Tech stack

| Layer     | Choice                                        |
|-----------|------------------------------------------------|
| Framework | Next.js ^16 (App Router)                        |
| Language  | TypeScript ^5 (strict)                          |
| Styling   | Tailwind CSS v4 (theme tokens in `app/globals.css`) |
| Auth/Data | Supabase (Auth + Postgres + RLS)                |
| Tests     | Vitest + Testing Library + Playwright           |
| Hosting   | Vercel (no deploy performed)                    |

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in once Supabase is reachable
npm run dev
```

## Scripts

| Command              | Purpose                                   |
|----------------------|-------------------------------------------|
| `npm run dev`        | Local dev server                           |
| `npm run build`      | Production build (passes)                  |
| `npm run start`      | Serve the production build                 |
| `npm run lint`       | ESLint (flat config, `next/core-web-vitals` + `next/typescript`) |
| `npm run typecheck`  | `tsc --noEmit` (strict)                    |
| `npm run test`       | Vitest unit tests                          |
| `npm run test:e2e`   | Playwright smoke — desktop + mobile (devs: `npx playwright install chromium`) |
| `npm run ci`         | lint + typecheck + test + build            |

## Supabase status — BLOCKED (owner gate)

The Arena Supabase connector reports CONNECTED but every API call returns 401.
**No database work has been applied** — no migrations, no RLS policies, no seed
imports. `types/database.ts` is hand-derived from the design doc
(`docs/SHOPNEKT_DATABASE_DESIGN.md`) and MUST be regenerated once the project is
reachable:

```bash
supabase gen types typescript --linked > types/database.ts
```

Until then: auth flows return "not configured" instead of crashing; the app
builds and runs fully without Supabase env vars. **Owner must reauthenticate in
Arena settings before any migration/seed work begins.**

## Key architecture facts

- Financials are integer TZS whole units (`lib/utils.ts` — rejects floats/negatives).
- Public views expose field allow-lists only (never raw geolocation)
  (see `types/database.ts` — `PublicShopView`).
- No `localStorage` auth, no service-role keys in the browser bundle.
- Server actions re-validate with the shared zod schemas.
- Light theme only; RTL support (`ar`); no emoji in the UI; no dark-blue primary
  buttons.

## Known limitations / blockers

1. **Playwright browsers cannot download in this sandbox** (`cdn.playwright.dev`
   unreachable). `e2e/smoke.spec.ts` is written and verified by production-build
   HTTP smoke (`/`, `/login`, `/signup`, `/vybe` → 200; unknown route → 404),
   but the browser-driven suite has NOT run. It requires:
   `npx playwright install chromium` + `npm run test:e2e` in an environment with
   browser-download access.
2. **No migrations applied** — see Supabase status above.
3. **`types/database.ts` is hand-derived**, not generated from a live schema.

## Branch & governance

- Branch: `arena/19d4ae66-shopnekt` (PR #1, docs-only, **unmerged by design**).
- Implementation commits are labeled `feat(scope): ...` and are separate from
  docs commits.
- No production deploy. No main/merge without owner approval.
