# ShopNekt V1 — Technical Architecture Document (TAD)

| Field | Value |
|---|---|
| Product | ShopNekt V1 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT (Revision 2) — pending owner approval** |
| Version | 2.0 |
| Companion docs | `SHOPNEKT_PRD.md`, `SHOPNEKT_DATABASE_DESIGN.md`, `SHOPNEKT_DESIGN_SYSTEM.md`, `SHOPNEKT_EXECUTION_PLAN.md`, `SHOPNEKT_DECISION_LOG.md` |

---

## 1. Architecture Decision Summary

| Decision | Choice |
|---|---|
| Framework | **Next.js (App Router) + TypeScript** |
| Database | **Supabase PostgreSQL 17** |
| Auth | **Supabase Auth** (JWT) |
| Authorization | **Row Level Security (RLS)** + server-side ownership re-check + **DB-enforced state transitions** |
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
  ├─ Public/SSR routes (SEO: stores, markets, services)  ← read RESTRICTED public views only
  ├─ Authenticated routes (dashboard, messaging, vybe)
  ├─ Route Handlers / Server Actions (business logic, ownership enforcement, state transitions)
  └─ Data Services / Client-side services (infinite-scroll cursors, prefetch)
        │ service_role ONLY on server (never browser)
        ▼
Supabase Platform
  ├─ Postgres (RLS-enforced + CHECK constraints + state-transition guards + restricted views)
  ├─ Auth (JWT)
  ├─ Storage (avatars, logos, images, AV scans)
  └─ (optional) Realtime (notifications unread, not chat)
```
**Credential rule:** anon/publishable key + URL are browser-safe (`NEXT_PUBLIC_`). Service-role key, JWT secret, DB password are **server-only** Vercel *Sensitive* env vars; never in client bundles.

**No client-side purchase payment path:** ShopNekt does NOT process buyer purchase payments in V1. Buyers pay sellers directly (see §13).

## 3. Database Entities & Relationships (summary; full in DATABASE_DESIGN)
- `profiles` (PRIVATE personal data) 1—1 `auth.users`.
- `shops` / `service_providers` (**public business data**, restricted public views, distinct tables) 1—1 `profiles` (V1).
- `seller_payment_details` — direct payment numbers/instructions, 1—1 per shop/service_provider.
- `products` → `shops` → `product_categories` → `markets`; `products.stock` (atomic reservation).
- `orders` + `order_items`; `payments` (brand placement + **subscription** billing); `subscriptions` (trial fields).
- `brand_showcases` + `brand_showcase_placements` (active derived, not hand-maintained).
- `group_buys` + `group_buy_participants` (manual verification, people counter).
- `flash_deals` (atomic claim); `vybe_posts` + `vybe_interactions` (like/share/save).
- `conversations` + `messages` (per-participant read); `notifications` + `notification_preferences`.
- `preferred_shops` (NEW); `legal_documents` + `legal_acceptances`; `audit_logs`; `admin_roles`.
- `languages` + `translations`; `store_templates`.
- **Multi-shop readiness:** `shops.owner_id` indexed; V1 enforces single active shop via partial unique index; relaxable in V2.

## 4. Database Indexes (key)
- `shops(owner_id)` partial unique (one-shop rule).
- `shops(slug)` unique; `shops(status)`; `shops(lat,lng)` (or restricted view).
- `products(shop_id)`, `products(category_id)`, `products(market)`; `products(search_tsv)` GIN.
- `service_providers(lat,lng)` GiST; `(category_id)`; `(status)`.
- `orders(buyer_id, status, created_at)`; `orders(shop_id)`.
- `payments(provider_ref)` unique (idempotency) — subscription/brand payment references.
- `brand_showcase_placements(start_ts, end_ts)`; `active` derived.
- `translations(entity, entity_id, field, locale)` unique.
- `group_buys(product_id, status)`; `group_buy_participants(group_buy_id, buyer_id)` unique.
- `preferred_shops(buyer_id, shop_id)` unique.
- `notifications(user_id, read)`; `messages(conversation_id, created_at)`.

## 5. Authentication & Authorization
- Sign-up: email/password (primary); phone OTP considered (Decision Log).
- **Roles:** `buyer`, `seller_product`, `seller_service`, `admin`, `moderator` (via `profiles.role` + `admin_roles`).
- **Authorization model:** RLS keyed on `auth.uid()` + ownership/role; **server Route Handlers re-validate ownership**; **DB-enforced state transitions** for all privileged fields (`status`, `subscription_id`, `payment_verified`, `verified`, etc.).
- **DB-enforced activation:** writes to `shops.status`/`service_providers.status` (and related privileged columns) are **revoked from the authenticated role** — only a security-definer path (server) may set them. Owner can manage shop metadata, never activation state.
- Admin elevation via `admin_roles` + server check only.

## 6. API Architecture
- Public/SEO: Server Components + `generateMetadata`/`generateStaticParams` over **restricted public views** (field allow-list).
- Mutations: Route Handlers / Server Actions, all server-side, **Zod-validated** (schemas shared client+server).
- **Idempotency:** payment webhooks and order-creation/payment-confirmation handlers are idempotent (unique refs / dedupe keys).
- Rate limiting at edge for public APIs.
- **No V1 purchase-payment path:** no buyer payment gateway; the public checkout flow renders seller payment details.

## 7. Storage Policies
Buckets: `avatars`, `shop-logos`, `shop-covers`, `product-images`, `service-photos`, `brand-logos`, `legal-assets`.
- Public read for logos/covers/product images (CDN) — via restricted public views/CDN.
- **Write only by owner** (`storage.objects` RLS keyed to `auth.uid()` + resource ownership — explicit path contract: `<user_id>/<resource>/<file>`).
- **AV scan** on upload before public serve. Type/size/dimension limits enforced client + server.

## 8. RLS Policies (model)
- `profiles`: **select self only** (private). No public read of personal data.
- `shops` / `service_providers`: public **read** via **restricted public view** (allow-listed fields only); **write** limited to owner (metadata); privileged columns **revoked** — server-only.
- `products`: public read where shop active + product active (via restricted view); write only shop owner.
- `orders`: read buyer or shop owner; write server-only.
- `seller_payment_details`: readable by seller (own) and **public purchaser checkout** via restricted view; write only seller (own) — **not** via client.
- `group_buys`: public read (open group data); write only seller.
- `group_buy_participants`: public read (roster/people count); buyer writes own `paid`; **only seller writes `verified`** — column-level revokation.
- `conversations`/`messages`: participants only; per-participant read state.
- `notifications`: owner only.
- `preferred_shops`: buyer only.
- `audit_logs` / `admin_*`: **no client access**; server-only (security definer). **DELETE/UPDATE revoked** (append-only).
- **Defense in depth:** restricted public views + RLS + server-side ownership re-check + Zod validation + DB state-transition guards.

## 9. Admin Permissions
- `admin_roles` (role, scopes: `seller:approve`, `content:moderate`, `brand:validate`, `category:manage`, `user:manage`, `audit:view`).
- Every admin action writes `audit_logs` (actor, action, target, before/after, ts).
- Destructive ops require reason; soft-delete where possible.
- **Admin/server-only writes to activation state** (status/subscription/payment_verified).

## 10. Seller & Subscription Lifecycle (server-enforced, free trial)
1. Seller submits application → `status='pending'` (DB guard: owner cannot set `active`).
2. Admin approves/rejects (`status='approved'`/`'rejected'`).
3. On approval → **subscription provisioned** (trial or paid) per §7: `status='active'` after **2-month free trial**; `payment_verified=true` only when billing actually begins.
4. Store/provider becomes `status='active'` **only after approval + provisioning**. (Trial start/expiry tracked in `subscriptions`.)
5. Trial expiry → billing begins (unresolved collection method).
6. Expiry/cancellation → `subscriptions.status='expired'`/`'canceled'` → visibility disabled.

**DB-enforced lifecycle:** activation state writes (`status`, `subscription_id`, `payment_verified`, `trial_*`) are not writable by the authenticated owner — only server/security-definer paths set them.

## 11. Group Buy (manual verification, people count)
- Seller creates group buy (product, group price, target **people**, payment instructions).
- Buyer joins (no payment at join). Follows seller payment instructions; submits "I've Paid" (`paid=true`).
- **Seller verifies** (`verified=true`, `verified_by`, `verified_at`). **No expiry timer; no auto-settlement/escrow/refund.**
- Participant counting via unique `(group_buy_id, buyer_id)` + trigger (never a hand-maintained `current_people` counter).

## 12. Server-Side Validation
- All inputs validated with shared Zod schemas (`lib/validations`).
- **Money = integer TZS whole units** (no floats, no "cents"). Server rejects non-integer/negative.
- Geo coords validated to plausible ranges; radius capped (≤100km).
- File uploads validated before Storage write.
- **Atomic inventory:** `UPDATE products SET stock = stock - :qty WHERE id=:id AND stock >= :qty` — never before order creation; rollback on failure.
- **Idempotency:** order creation scoped by client key; payment-confirmation confirmation by `(order_id, buyer_id)` dedupe.

## 13. External Buyer-to-Seller Payments (V1)
**This is a hard V1 business rule.** ShopNekt does NOT process buyer purchase payments.
- Buyers pay sellers **directly outside ShopNekt**.
- Sellers provide payment numbers (Lipa Namba or other supported direct payment details) and payment instructions.
- Sellers manage/update their own payment details; payment details are associated with the correct seller/store.
- Buyer workflow: select product → place order → **ShopNekt displays seller's payment instructions and payment number** → buyer pays directly → buyer submits payment confirmation/reference → **seller manually verifies** → seller updates the order's payment confirmation status → seller proceeds with fulfilment.
- **Restrictions:** no ShopNekt wallet; no escrow; no holding customer funds; **no buyer purchase-payment gateway in V1**; no automatic assumption of payment; payment confirmation auditable; **order status ≠ payment status**.
- **Subscription billing is a separate system** and is NOT conflated with external buyer-to-seller payments.
- **No subscription payment provider is invented**; subscription payment collection method remains an **unresolved decision**.

## 14. Background Processing
- **pg_cron:** brand placement expiry, subscription trial expiry/billing transition, deal window closure, notification digests.
- **Edge functions (optional):** payment webhooks (subscription billing only), AI proxy, image post-processing.
- **Trial-expiry notification** scheduled at (trial_end − N days).

## 15. Error Handling
- Error boundary (client) + standardized API envelope `{error:{code,message,requestId}}`.
- No stack traces/secrets in client errors. Structured server logging with `requestId`. Webhook retries + dead-letter.

## 16. Logging & Audit Trails
- `audit_logs` append-only for governance incl. payment confirmations and activation transitions. Structured JSON logs; PII redacted.
- 360 AI logs only with consent + retention. No secrets to client.

## 17. Security & Privacy
- **Secrets** (service-role, JWT, DB password) → Vercel *Sensitive* / Supabase Vault; never `NEXT_PUBLIC_`.
- **Profile privacy:** personal data in `profiles`/auth is private; **public SSR pages and restricted views query business tables ONLY**; never join personal data into public responses.
- **Restricted public views (allow-list):** public listing/discovery expose business name, logo, cover, description, categories, hours, pricing, **payment details (checkout-only)**, coarse location; include no personal data; exact address/geo not in public listing/SSR list.
- RLS everywhere; least privilege; Supabase-managed passwords; HTTPS/HSTS; parameterized queries; rate limits; report/block; moderation queue; consent + retention for AI.

## 18. Performance & Scalability
- **Performance budgets:** LCP < 2.5s, INP < 200ms, CLS < 0.1, search < 500ms, API p95 < 300ms.
- **Initial loading:** render essential UI quickly; prioritize above-the-fold; no full marketplace load at startup; skeleton placeholders.
- **Infinite scroll:** cursor-based pagination; batch fetch; dedupe; preserve position on back-nav; graceful fallback.
- **Prefetching:** preload next batch before reaching end; prefetch likely next destinations; avoid excessive requests.
- **Images/media:** responsive sizes, lazy-load below fold, format optimization, caching/CDN.
- **Pull-to-refresh** on mobile where appropriate.
- **Navigation:** smooth between Home/Vybe/Market/Flash Deals/Group Buy; no full-page reloads; preserve nav state.
- Code-splitting + lazy loading for heavy modules (maps, charts, 360 AI).
- **N+1 avoidance:** batch includes, indexed lookups.
- **Core Web Vitals** monitoring; test on low-end Android + slower networks.
- SSR/SSG public; `stale-while-revalidate`; CDN images; indexes above; pooler.
- V1 is **not** production-scale; single-region us-east-1, Free plan. No egress strategy/failover yet.

## 19. SEO & Public Rendering
- SSR public store/market/service pages via restricted views; `generateMetadata`; `hreflang`; sitemap/robots; structured data; `noindex` for unpublished.

## 20. Testing Strategy
- **Vitest:** validation, pricing, RLS logic (test DB), utilities.
- **Playwright:** signup, sell-products flow, service registration, external-payment order flow, seller activation gate, admin approval, language switch, group-buy verification, **RLS regression tests**, performance smoke (LCP under budget).
- **RLS tests:** explicit cross-tenant isolation, including **public view field allow-list** and **privileged-column write rejection**.
- **CI:** required on every PR (typecheck, lint, Vitest, Playwright smoke, Claude review, owner approval).

## 21. Deployment & Environments
- **Local:** `.env.local` (see CONNECTION_REPORT recommended config).
- **Preview:** Vercel preview per branch/PR (env scoped `preview`).
- **Production:** Vercel prod (env scoped `production`); **deploy only after explicit owner approval**.
- DB changes via **versioned migrations** (not run yet per current restriction).

## 22. Outstanding Technical Questions
See `SHOPNEKT_DECISION_LOG.md` — payment collection for subscriptions, 30-product boundary, trial activation point, final language list, auth methods, admin MFA, search engine, realtime, custom domain, analytics, and unresolved configuration.

*End of TAD (Revision 2).*
