# ShopNekt V1 — Technical Architecture Document (TAD)

| Field | Value |
|---|---|
| Product | ShopNekt V1 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT (Revision 1) — pending owner approval** |
| Version | 1.1 |
| Companion docs | `SHOPNEKT_PRD.md`, `SHOPNEKT_DATABASE_DESIGN.md`, `SHOPNEKT_DESIGN_SYSTEM.md`, `SHOPNEKT_EXECUTION_PLAN.md`, `SHOPNEKT_DECISION_LOG.md` |

---

## 1. Architecture Decision Summary

| Decision | Choice |
|---|---|
| Framework | **Next.js (App Router) + TypeScript** |
| Database | **Supabase PostgreSQL 17** |
| Auth | **Supabase Auth** (JWT) |
| Authorization | **Row Level Security (RLS)** + server-side ownership re-check |
| Hosting | **Vercel** (preview per PR; prod only on owner approval) |
| Unit tests | **Vitest** |
| E2E tests | **Playwright** |
| Topology | **Modular monolith** (V1) |

## 2. System Topology
```
Browser / PWA (Next.js client)
   │ HTTPS
   ▼
Next.js App Router (Vercel)
  ├─ Public/SSR routes (SEO: stores, markets, services)  ← read BUSINESS tables only
  ├─ Authenticated routes (dashboard, messaging, vybe)
  └─ Route Handlers / Server Actions (business logic, ownership enforcement)
        │ service_role ONLY on server (never browser)
        ▼
Supabase Platform
  ├─ Postgres (RLS-enforced)
  ├─ Auth (JWT)
  ├─ Storage (avatars, logos, images, AV scans)
  └─ (optional) Realtime
```
**Credential rule:** anon/publishable key + URL are browser-safe (`NEXT_PUBLIC_`). Service-role key, JWT secret, DB password are **server-only** Vercel *Sensitive* env vars; never in client bundles.

## 3. Database Entities & Relationships (summary; full in DATABASE_DESIGN)
- `profiles` (PRIVATE personal data) 1—1 `auth.users`.
- `shops` / `service_providers` (**public business data**, distinct tables) 1—1 `profiles` (V1).
- `products` → `shops` → `product_categories` → `markets`.
- `orders` → `order_items`; `payments`; `subscriptions`.
- `brand_showcases` + `brand_showcase_placements`.
- `group_buys` + `group_buy_participants` (manual verification).
- `flash_deals`; `vybe_posts` + `vybe_interactions` (like/share/save; **no comments/follows**).
- `conversations` + `messages`; `notifications` + `notification_preferences`.
- `legal_documents` + `legal_acceptances`; `audit_logs`; `admin_roles`.
- `languages` + `translations`; `store_templates`.
- **Multi-shop readiness:** `shops.owner_id` indexed; V1 enforces single active shop via partial unique index/trigger, relaxable in V2.

## 4. Database Indexes (key)
- `shops(owner_id)` partial unique (one-shop rule).
- `shops(slug)` unique; `shops(status)`; `shops(lat,lng)`.
- `products(shop_id)`, `products(category_id)`, `products(market)`; `products(search_tsv)` GIN.
- `service_providers(lat,lng)` GiST; `(category_id)`; `(status)`.
- `orders(buyer_id, status, created_at)`; `orders(shop_id)`.
- `payments(provider_ref)` unique (idempotency).
- `brand_showcase_placements(start_ts, end_ts, active)`.
- `translations(entity, entity_id, field, locale)` unique.
- `group_buys(product_id, status)`.

## 5. Authentication & Authorization
- Sign-up: email/password (primary); phone OTP considered (Decision Log).
- **Roles:** `buyer`, `seller_product`, `seller_service`, `admin`, `moderator` (via `profiles.role` + `admin_roles`).
- **Authorization model:** RLS keyed on `auth.uid()` + ownership/role; **server Route Handlers re-validate ownership** (never trust client). Admin elevation via `admin_roles` + server check only.

## 6. API Architecture
- Public/SEO: Server Components + `generateMetadata`/`generateStaticParams`.
- Mutations: Route Handlers / Server Actions, all server-side, **Zod-validated** (schemas shared client+server).
- **Idempotency:** payment/webhook handlers idempotent via `payments.provider_ref` unique.
- Rate limiting at edge for public APIs.

## 7. Storage Policies
Buckets: `avatars`, `shop-logos`, `shop-covers`, `product-images`, `service-photos`, `brand-logos`, `legal-assets`.
- Public read for logos/covers/product images (CDN).
- **Write only by owner** (`storage.objects` RLS keyed to `auth.uid()` + resource ownership).
- **AV scan** on upload before public serve. Type/size/dimension limits enforced client + server.

## 8. RLS Policies (model)
- `profiles`: **select self only** (private). No public read of personal data.
- `shops` / `service_providers`: public **read** where `status='active'`; **write** only owner.
- `products`: public read where shop active + product active; write only shop owner (FK to `shops.owner_id`).
- `orders`: read buyer or shop owner; write server-only.
- `messages`/`conversations`: participants only.
- `notifications`: owner only.
- `group_buy_participants`: participant read; `verified` write only group creator (seller).
- `audit_logs` / `admin_*`: **no client access**; server-only (security definer).
- **Defense in depth:** RLS + server-side ownership re-check + Zod validation.

## 9. Admin Permissions
- `admin_roles` (role, scopes: `seller:approve`, `content:moderate`, `brand:validate`, `category:manage`, `user:manage`, `audit:view`).
- Every admin action writes `audit_logs` (actor, action, target, before/after, ts).
- Destructive ops require reason; soft-delete where possible.

## 10. Seller & Subscription Lifecycle (server-enforced)
1. Seller submits application → `status='pending'`.
2. Admin approves/rejects (`status='approved'`/`'rejected'`). **Approval first.**
3. On approval, seller selects plan → `subscriptions` created (`status='pending'`, `payment_verified=false`).
4. Payment verified → `subscriptions.payment_verified=true`, `status='active'`.
5. Store becomes `status='active'` **only when approved AND payment_verified**.
6. Expiry cron flips `subscriptions.status='expired'` → store visibility disabled.

## 11. Group Buy (manual verification)
- Seller creates group buy (product, group price, target **people**).
- Buyer joins (no payment at join). Follows seller payment instructions; submits "I've Paid" (`paid=true`).
- **Seller verifies** (`verified=true`, `verified_by`, `verified_at`). **No expiry timer; no auto-settlement/escrow/refund.**

## 12. Server-Side Validation
- All inputs validated with shared Zod schemas (`lib/validations`).
- **Money = integer TZS whole units** (no floats, no "cents"). Server rejects non-integer/negative.
- Geo coords validated to plausible ranges; radius capped (≤100km).
- File uploads validated before Storage write.

## 13. Background Processing
- **pg_cron:** brand placement expiry, subscription expiry, deal window closure, notification digests.
- **Edge functions (optional):** payment webhooks, AI proxy, image post-processing.

## 14. Error Handling
- Error boundary (client) + standardized API envelope `{error:{code,message,requestId}}`.
- No stack traces/secrets in client errors. Structured server logging with `requestId`. Webhook retries + dead-letter.

## 15. Logging & Audit Trails
- `audit_logs` append-only for governance. Structured JSON logs; PII redacted.
- 360 AI logs only with consent + retention. No secrets to client.

## 16. Security & Privacy
- **Secrets** (service-role, JWT, DB password) → Vercel *Sensitive* / Supabase Vault; never `NEXT_PUBLIC_`.
- **Profile privacy:** personal data in `profiles`/auth is private; **public SSR pages query business tables only**; never join personal data into public responses.
- RLS everywhere; least privilege; Supabase-managed passwords; HTTPS/HSTS; parameterized queries; rate limits; report/block; moderation queue; consent + retention for AI.

## 17. Performance & Scalability
- SSR/SSG public; `stale-while-revalidate`; CDN images; indexes above; pooler; code-splitting; image/font optimization.
- Targets: LCP <2.5s mobile; search <500ms; API p95 <300ms.

## 18. SEO & Public Rendering
- SSR public store/market/service pages; `generateMetadata`; `hreflang`; sitemap/robots; structured data; `noindex` for unpublished.

## 19. Testing Strategy
- **Vitest:** validation, pricing, RLS logic (test DB), utilities.
- **Playwright:** signup, sell-products flow, service registration, checkout, admin approval, language switch, group-buy verification.
- **RLS tests:** explicit cross-tenant isolation (personal data never readable cross-user; business data only when active).
- **CI:** required on every PR (typecheck, lint, Vitest, Playwright smoke, Claude review, owner approval).

## 20. Deployment & Environments
- **Local:** `.env.local` (see CONNECTION_REPORT recommended config).
- **Preview:** Vercel preview per branch/PR (env scoped `preview`).
- **Production:** Vercel prod (env scoped `production`); **deploy only after explicit owner approval**.
- DB changes via **versioned migrations** (not run yet per current restriction).

## 21. Outstanding Technical Questions
See `SHOPNEKT_DECISION_LOG.md` (payment provider, final language list, 30-product boundary, auth methods, admin MFA, search engine, realtime, etc.).

*End of TAD (Revision 1).*
