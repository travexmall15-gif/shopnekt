# ShopNekt V1 — Technical Architecture Document (TAD)

| Field | Value |
|---|---|
| Product | ShopNekt V1 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT — pending owner approval** |
| Version | 1.0 |
| Companion docs | `SHOPNEKT_PRD.md`, `SHOPNEKT_DATABASE_DESIGN.md`, `SHOPNEKT_DESIGN_SYSTEM.md`, `SHOPNEKT_EXECUTION_PLAN.md`, `SHOPNEKT_DECISION_LOG.md` |

---

## 1. Architecture Decision Summary

| Decision | Choice | Rationale |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | SSR/SSG for SEO, API routes for server logic, Vercel-native |
| Database | **Supabase PostgreSQL 17** | Managed PG, auth, storage, realtime in one platform |
| Auth | **Supabase Auth** | Email/password + (TBD) phone OTP; JWT-based |
| Authorization | **Row Level Security (RLS)** | DB-enforced, defense-in-depth |
| Hosting | **Vercel** | Preview deployments, edge network, zero-config Next.js |
| Unit tests | **Vitest** | Fast, TS-native |
| E2E tests | **Playwright** | Real browser flows |
| Topology | **Modular monolith** | One deployable, internally modular; multi-shop-ready later |

## 2. System Topology

```
Browser / PWA (Next.js client)
        │  HTTPS
        ▼
Next.js App Router (Vercel)
  ├─ Public/SSR routes (SEO: stores, markets, services)
  ├─ Authenticated routes (dashboard, messaging)
  └─ Route Handlers / Server Actions (business logic)
        │  service_role ONLY on server (never browser)
        ▼
Supabase Platform
  ├─ Postgres (RLS-enforced)  ── entities, relationships
  ├─ Auth (JWT)               ── users, sessions
  ├─ Storage (avatars, logos, product images, av scans)
  └─ Realtime (optional: chat presence)  [V1 optional]
```

**Credential rule:** The Supabase **publishable/anon key** + URL are safe for the browser (`NEXT_PUBLIC_*`). The **service-role key** and **JWT secret** are used **only in server-side Route Handlers / Server Actions** via Vercel *Sensitive* env vars. They are **never** imported into client bundles.

## 3. Database Entities & Relationships (summary; full in DATABASE_DESIGN)

- `profiles` 1—1 `auth.users`; holds personal (private) data + `seller_type`.
- `shops` (product sellers) 1—1 `profiles` (V1); 1—many `products`; many—many `shop_categories`.
- `service_providers` (distinct) 1—1 `profiles`; many service offerings; location-based.
- `products` belong to one `shops` and one `product_categories` → one `markets`.
- `service_providers` belong to `service_categories`.
- `orders` 1—many `order_items`; 1—1 `payments`; reference `subscriptions`.
- `brand_showcases` + `brand_showcase_placements` (paid).
- `group_buys` + `group_buy_participants`.
- `flash_deals` reference `products`.
- `conversations` + `messages`; `notifications` + `notification_preferences`.
- `vybe_posts` + `vybe_interactions` + `follows`.
- `legal_documents` + `legal_acceptances`; `audit_logs`; `admin_roles`.
- `languages` + `translations` (i18n/content).
- `store_templates`.

**Multi-shop readiness:** `shops.owner_id` is indexed but V1 enforces a single active shop per owner via a partial unique index / trigger that can be relaxed in V2 without schema rebuild.

## 4. Database Indexes (key examples)

- `shops(owner_id)` unique partial (`status` active) — one-shop rule.
- `shops(slug)` unique.
- `products(shop_id)`, `products(category_id)`, `products(market)`.
- `service_providers(lat, lng)` + GiST/btree for radius queries (or `earthdistance`).
- `orders(buyer_id, status, created_at)`.
- `products` & `service_providers` GIN trigram indexes for full-text search (`gin(trgm)`).
- `translations(entity, field, locale)`.
- `brand_showcase_placements(start_ts, end_ts)` for active-window queries.

## 5. Authentication & Authorization

- **Sign-up:** email/password (primary). Phone OTP considered (Decision Log).
- **Sessions:** Supabase Auth JWTs; refresh rotation ON.
- **Roles:**
  - `buyer` (default)
  - `seller_product`, `seller_service` (after registration + approval)
  - `admin`, `moderator` (Supabase role / `admin_roles` table + custom claims)
- **Authorization model:** RLS policies keyed on `auth.uid()` and `profiles.role`/ownership. Server-side Route Handlers re-validate (never trust client).
- **Admin elevation:** Only via `admin_roles` + server checks; not derivable from client input.

## 6. API Architecture

- **Public/SEO:** Server Components + `generateStaticParams`/`generateMetadata` for stores, markets, services.
- **Mutations:** Route Handlers (`/api/...`) or Server Actions, all server-side, input-validated (Zod).
- **Validation:** Shared Zod schemas used by client (UX) **and** server (authority).
- **Idempotency:** Payment/webhook handlers idempotent via `payment_id` unique constraint.
- **Rate limiting:** Edge middleware for public APIs; stricter for auth/messaging.

## 7. Storage Policies

Buckets: `avatars`, `shop-logos`, `shop-covers`, `product-images`, `service-photos`, `brand-logos`, `legal-assets`.
- Public read for logos/covers/product images (optimized via Supabase CDN).
- **Write only by owner** (RLS on `storage.objects` keyed to `auth.uid()` + resource ownership).
- **Antivirus/scan** on upload (Supabase scan or post-upload job) before public serve.
- File-type/size limits enforced both client + server.

## 8. RLS Policies (model)

- `profiles`: select self + public business fields only; update self.
- `shops`: public **read** where `status='active'`; write only owner.
- `service_providers`: public read where approved+paid; write only owner.
- `products`: public read where shop active; write only shop owner (via FK to `shops.owner_id`).
- `orders`: read buyer or seller (shop owner); write via server only.
- `messages`/`conversations`: read/write only participants.
- `notifications`: read only owner.
- `audit_logs`: insert server-only (security definer); no client read.
- `admin_*` tables: no client access; server-only via service role + admin check.

**Defense in depth:** RLS + server-side ownership re-check + Zod validation.

## 9. Admin Permissions

- `admin_roles` (role, scope).
- Permissions: `seller:approve`, `content:moderate`, `brand:validate`, `category:manage`, `user:manage`, `audit:view`.
- Every admin action writes `audit_logs` (actor, action, target, before/after, ts).
- Destructive ops require a reason and are non-reversible-by-design (soft-delete where possible).

## 10. Server-Side Validation

- All inputs validated with Zod schemas co-located in a `lib/validations` module.
- Money handled as integer minor units (e.g., TZS cents) to avoid float errors.
- Geo coordinates validated to plausible ranges; radius capped (e.g., ≤ 100 km).
- File uploads validated (type, size, dimensions) before Storage write.

## 11. Background Processing

- **Supabase Cron / pg_cron** for: brand placement expiry, subscription expiry checks, deal window closure, notification digests.
- **Edge functions** (optional) for payment webhooks, AI proxy to 360 AI, image post-processing.
- Long tasks (bulk import) deferred to V2.

## 12. Error Handling

- Centralized error boundary (client) + standardized API error envelope `{error:{code,message,requestId}}`.
- No stack traces / secrets in client errors.
- Structured server logging with `requestId` correlation.
- Retry/offset for webhooks; dead-letter for failed jobs.

## 13. Logging & Audit Trails

- `audit_logs` table (append-only) for governance actions.
- Application logs via Vercel + structured JSON; PII redacted.
- 360 AI conversations logged only with user consent and retention policy.
- No secrets/logs to client.

## 14. Security & Privacy

- **Secrets:** service-role key, JWT secret, DB password → Vercel *Sensitive* env vars / Supabase Vault. Never `NEXT_PUBLIC_`.
- **RLS everywhere**; least privilege.
- **Passwords:** Supabase-managed (bcrypt/argon); never stored by app.
- **PII minimization:** personal profiles private; public pages expose only explicit business info.
- **Transport:** HTTPS only; HSTS; secure cookies.
- **Injection:** parameterized queries (Supabase); sanitize all user content; escape in i18n.
- **Abuse:** rate limits, CAPTCHA on auth/search, report/block, content moderation queue.
- **Compliance:** consent for AI logging; data-retention + deletion workflow.

## 15. Performance & Scalability

- SSR/SSG for public; `stale-while-revalidate` caching; CDN for images.
- DB: indexes above; connection pooling (Supabase pooler); read scaling later.
- Frontend: code-splitting, image optimization, font optimization (Inter), lazy hydration.
- Targets: LCP < 2.5s mobile; search < 500ms; API p95 < 300ms.

## 16. SEO & Public Rendering

- Server-rendered public store/market/service pages.
- `generateMetadata` per route; `hreflang` for supported languages; sitemap + robots.
- Structured data (Product, LocalBusiness, Offer) for rich results.
- `noindex` for unpublished/private.

## 17. Testing Strategy

- **Unit (Vitest):** validation, pricing, RLS-policy logic (via test DB), utilities.
- **Integration:** API route tests against ephemeral Supabase (or mocked client).
- **E2E (Playwright):** critical journeys — signup, sell-products flow, service registration, checkout, admin approval, language switch.
- **RLS tests:** explicit tests asserting cross-tenant isolation.
- **CI:** run on every PR (GitHub Actions or Vercel CI); required checks before merge (Claude review + tests + owner approval).

## 18. Deployment & Environments

- **Local:** `.env.local` (see CONNECTION_REPORT recommended config).
- **Preview:** Vercel preview per branch/PR; env scoped to `preview`.
- **Production:** Vercel production; env scoped to `production`; **deploy only after explicit owner approval**.
- Database changes via **versioned migrations** (Supabase CLI / migration files) — not run yet (per current restriction).

## 19. Outstanding Technical Questions (see Decision Log)

- Payment provider + webhook model for TZS.
- Phone OTP auth feasibility/timeline.
- Search engine: native PG full-text vs external (Meilisearch/Algolia) at scale.
- Whether to enable Realtime for chat in V1.
- Admin MFA + SSO.
- Multi-currency data model timing.

*End of TAD.*
