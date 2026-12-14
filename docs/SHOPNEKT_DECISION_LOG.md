# ShopNekt V1 — Decision Log

| Field | Value |
|---|---|
| Product | ShopNekt (QNEX360) |
| Author | Lead Software Architect (ARENA AI) |
| Status | **Living document — pending owner ratification** |
| Version | 1.0 |

> This log records **confirmed decisions**, **assumptions requiring approval**, and an **explicit outstanding-questions list**. Per assignment rules, ambiguous requirements are **not** silently resolved.

---

## 1. Confirmed Decisions

### Environment (from Assignment 1 — Environment Connection)
| # | Decision | Evidence |
|---|---|---|
| E1 | GitHub repo `travexmall15-gif/shopnekt`, default branch `main` | Verified via `gh` |
| E2 | New Supabase project **`shopnekt`** created (ref `uduzwzyinxaektjyivyb`, us-east-1, PostgreSQL 17, Free) | Created; ACTIVE_HEALTHY |
| E3 | Canonical Vercel project = **`shopnekt`** (`prj_5m56AsgFKYwrwBSann0xnRZwebGI`), team `travexmall15-gif's projects` | Selected by owner |
| E4 | Git link to `shopnekt` repo to be completed via **Vercel dashboard** (non-destructive) | Owner choice |
| E5 | Public anon/publishable key for client: `sb_publishable_FKNVnWezvxs5_YAA99N80g_od592wjQ` | From Supabase keys (public-safe) |
| E6 | Service-role key / JWT secret / DB password are **server-only**, never in `NEXT_PUBLIC_*` | Security rule enforced |

### Product / Architecture (from Assignment 2 — Blueprint brief)
| # | Decision |
|---|---|
| A1 | Stack: **Next.js (App Router) + TypeScript + Supabase (Postgres/Auth/Storage) + RLS + Vercel + Vitest + Playwright**. |
| A2 | **Modular monolith** for V1 (one deployable, internally modular). |
| A3 | Two distinct seller data models: **Product Shops** (`shops`) vs **Service Providers** (`service_providers`). |
| A4 | **One seller entity per user in V1**; schema designed to allow multiple shops later without rebuild. |
| A5 | Seller goes public **only after admin approval AND verified payment** (Approval + Payment gate). |
| A6 | Brand Showcase pricing fixed: **TZS 5,000/day, 20,000/week, 50,000/month**; expired placements hidden but brand profile retained. |
| A7 | Four product markets: **Fashion, Electronics, Vehicle, HomeLiving**. Services discovered separately via "Find Services Near You". |
| A8 | Proposed 6 interface languages: **English, Kiswahili, Arabic (RTL), French, Portuguese, Hausa** — *final list pending owner confirmation*. |
| A9 | **No fabricated translations**; show original when no translation exists. |
| A10 | Brand identity: logo **Concept 3 (flowing S)**; gradient **#E6007A → #6A0DAD**; white symbol on purple icon; white/light UI; **Inter** font. |
| A11 | **No emoji anywhere in the UI**; **no dark-blue primary buttons**. |
| A12 | Splash screen: white bg, small centered S-symbol (no wordmark), two animated dots, small `qnex360` text bottom. |
| A13 | Personal profiles private; public pages show only explicit business info. |
| A14 | Legal Centre documents: ToS, Privacy, Cookie, Seller Agreement, Subscription/Billing, Refund/Cancellation, Community Guidelines, IP Policy, Acceptable Use — versioned with acceptance records. |
| A15 | Development governance: ARENA AI = implementer, CLAUDE = reviewer/auditor, PROJECT OWNER = final authority; no prod deploy without owner approval; no concurrent multi-agent edits on same branch. |
| A16 | Money stored as integer minor units (TZS cents) to avoid float errors. |

---

## 2. Assumptions Requiring Approval

| # | Assumption | Why it needs confirmation |
|---|---|---|
| AS1 | **Branch handling:** Work is kept on session branch `arena/19d4ae66-shopnekt` and the PR is opened from it (platform constraint forbids creating/switching branches mid-session). The "separate documentation branch" intent (docs not on `main`) is satisfied. | Session/platform rule vs. brief wording; confirm acceptable. |
| AS2 | Pricing currency **TZS** is primary; multi-currency deferred. | Confirm no USD/EUR needed in V1. |
| AS3 | Email/password auth is sufficient for V1 launch; phone OTP optional later. | Affects auth scope (Phase 1). |
| AS4 | Light theme only in V1 (dark mode deferred). | Design System states light; confirm. |
| AS5 | Native PostgreSQL full-text search adequate for V1; external engine (Meilisearch/Algolia) only if scale demands. | Affects Phase 6 cost/complexity. |
| AS6 | 360 AI is **assistive/drafts-only** in V1; no autonomous posting. | Scope/risk. |
| AS7 | Realtime (Supabase) not required for V1 chat (polling acceptable). | Affects Phase 5. |
| AS8 | Reference/seed data only (no fake PII, no fabricated listings) during development. | Compliance. |

---

## 3. ⭐ Outstanding Questions for Project Owner

> Please confirm/answer before/while we exit the blueprint phase. Items tagged **[BLOCKER]** gate dependent phases.

1. **[BLOCKER] Payments provider for TZS** — which provider(s) (e.g., Flutterwave, M-Pesa/Tigo Pesa, SELCOM)? Needed for Phases 2–3.
2. **[BLOCKER] Final 6-language list** — confirm English, Kiswahili, Arabic, French, Portuguese, Hausa (incl. Hausa). Any add/remove?
3. **[BLOCKER] Seller subscription plans & pricing** — what are the plan tiers/prices sellers pay after approval? (Brand pricing is fixed; seller pricing is not yet specified.)
4. **One user = product seller AND service provider?** — A4 assumes one entity type per user in V1. Confirm or allow both.
5. **Auth methods** — email/password only, or also phone OTP / social login in V1?
6. **Admin auth hardening** — require MFA/SSO for admin/moderator roles?
7. **Search engine** — accept native PG FTS for V1, or provision external search early?
8. **Realtime chat** — acceptable to ship V1 chat via polling, or require websockets/Realtime?
9. **Group Buy settlement** — who fulfills/collects at threshold: platform, seller, or per-participant orders? Refund path if threshold unmet?
10. **Flash Deals inventory** — hard cap vs soft cap; price-honor window if deal ends mid-checkout?
11. **Service Provider "Find Near You"** — max search radius default (proposed ≤ 100 km); city/country fallback behavior?
12. **Brand ↔ Store link** — is the optional "ShopNekt store link" a hard requirement for brand placement, or purely optional?
13. **Vybe content** — public by default? Any age/visibility gating? Media types allowed?
14. **Data residency / compliance** — any required region beyond us-east-1 (e.g., for Tanzanian user data)? Confirm us-east-1 acceptable.
15. **Production domain** — will ShopNekt use a custom domain (e.g., shopnekt.com) or Vercel default for launch? Needed for Auth `site_url` + SEO.
16. **Analytics** — any analytics/consent tooling required in V1 (PostHog/Plausible), or defer?
17. **Duplicate Vercel projects** — `shopnekt-z1sx` and `shopnekt01-z1sx` already exist with production deployments; keep, rename, or delete?
18. **Stale Vercel env secrets** — existing `shopnekt` project holds service-role/JWT secrets for an *older* Supabase project; rotate/remove when we repoint to the new `shopnekt` project?

---

## 4. Change History

| Date | Change |
|---|---|
| 2026-12-14 | Initial blueprint documents authored; environment connected; decisions A1–A16, E1–E6 recorded; 18 open questions logged. |

*End of Decision Log.*
