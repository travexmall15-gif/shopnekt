# ShopNekt V1 — Execution Plan

| Field | Value |
|---|---|
| Product | ShopNekt V1 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT (Revision 2) — pending owner approval** |
| Version | 2.0 |
| Companion docs | `SHOPNEKT_PRD.md`, `SHOPNEKT_TAD.md`, `SHOPNEKT_DATABASE_DESIGN.md`, `SHOPNEKT_DESIGN_SYSTEM.md`, `SHOPNEKT_DECISION_LOG.md` |

---

## 1. Development Workflow (enforced)

```
Blueprint ─▶ Owner Approval ─▶ Feature Implementation ─▶ GitHub PR
   ─▶ Claude Review ─▶ Fixes ─▶ Automated Tests (Vitest + Playwright)
   ─▶ Owner Approval ─▶ Deploy (preview) ─▶ (prod only after explicit owner approval)
```
- **ARENA AI:** primary implementation engineer.
- **CLAUDE:** independent senior engineer + security auditor (reviews every PR).
- **PROJECT OWNER:** final authority on product decisions, architecture approval, production releases.
- **Rules:** no production deploy without explicit owner approval; never two agents editing the same branch simultaneously; **no independent agent on the same branch**.

## 2. Branching & CI
- Feature branches per task: `feat/<slug>`, `fix/<slug>`.
- All work via Pull Request to `main`; required checks: typecheck, lint, Vitest, Playwright (smoke), Claude review, owner approval.
- **RLS regression tests** required on every data-bearing PR (identity, selling, commerce, promotion, social, admin).
- Vercel preview deployments per PR; production only on approved merge to `main`.

## 3. Phases, Tasks, Dependencies, Acceptance

### Phase 0 — Foundation (no features, enablement)
- **Tasks:** Scaffold Next.js + TS + Tailwind; Supabase client; Vitest + Playwright; CI pipeline; env config (per CONNECTION_REPORT); design tokens; base layouts; **migration tooling** (Supabase CLI); **RLS test harness**; **restricted-view seed-level contract**; performance instrumentation (Performance Measurement API, LCP beacons).
- **Depends on:** Supabase project `qpaoqpsfxqbbepxqvvkf` (intended, owner-verified); Vercel build configuration (owner-side fix — see CONNECTION_REPORT.md); PRD/TAD/Database approved. (The legacy ref `uduzwzyinxaektjyivyb` is retired and must not be used.)
- **Acceptance:** App boots; CI green; design tokens render; Supabase ping succeeds; lint/typecheck pass; migration tooling dry-run works.

### Phase 1 — Identity, i18n, Legal framework
- **Tasks:** Auth (signup/login), `profiles`, language switcher + 6-language scaffold (final TBC), RTL for Arabic, design-system components, splash screen, **legal document store + acceptance records (moved in from Phase 7)**, legal-acceptance gate contract for seller registration.
- **Depends on:** Phase 0.
- **Acceptance:** Users authenticate; language persists; Arabic RTL; splash matches spec; legal documents versioned + acceptance recorded; **seller registration blocked until legal acceptance (gate exists)**.

### Phase 2 — Selling Onboarding
- **Tasks:** Product Shop wizard, Service Provider registration (category-adaptive), ~20 store templates, image upload + AV, geo/GPS capture, **seller payment-details** (Lipa Namba / other direct payment numbers + instructions), minimal admin approval queue, **subscription tiers (PROPOSED — Starter TZS 20,000/mo ≤15; Growth TZS 30,000/mo ≤30 — boundary at 30 flagged; Business TZS 50,000/mo 30-50; Unlimited Plus TZS 60,000/mo >50)**, **2-month free-trial provisioning** (trial_start/trial_end/trial_status/billing_status tracked; no fee during trial; trial-expiry notification), **DB-enforced activation** (owner cannot set `active`/privileged columns), restricted public views.
- **Depends on:** Phases 0–1; subscription payment-collection method (unresolved) for billing start; 30-product boundary + trial-activation point (owner confirmation).
- **Acceptance:** End-to-end seller flow; store hidden until approved + provisioned; subscription selected after approval; **activation state is DB-enforced (no self-activation)**; seller payment details writable only by owner; restricted public views expose no private data; one-shop rule enforced; two-month trial tracked with no fees during trial.

### Phase 3 — Commerce (External buyer-to-seller)
- **Tasks:** Products CRUD, four markets (Fashion/Electronics/Vehicle/HomeLiving) + category trees, cart, **order creation** (external buyer-to-seller — NO ShopNekt process of buyer payments), checkout screen displaying seller's payment instructions/number, order/payment **status separation**, **buyer payment-confirmation submission** (reference + audit), **seller manual verification**, **atomic inventory reservation** (concurrency-safe), **idempotent order creation** (client key), basic seller dashboard.
- **Depends on:** Phase 2. (**No buyer payment-gateway provider needed in V1.**)
- **Acceptance:** Order created at checkout (not paid); reservation never negative; order status ≠ payment confirmation status; payment-confirmation audited; checkout shows seller payment details; no ShopNekt payment capture.

### Phase 4 — Promotion
- **Tasks:** Brand Showcase (registration, plans TZS 5k/20k/50k, payment, carousel + swipe, **derived active** expiry), Flash Deals (**atomic claim**, cap enforced, expired hides), Group Buy (**manual seller verification** — people-count, join ≠ payment, no expiry/escrow/refund, unique people constraint, seller-only verify columns).
- **Depends on:** Phases 2–3.
- **Acceptance:** Only verified-active brands in carousel; expired hidden; flash-deal cap enforced under concurrency; group-buy people count correct + seller verification only; no expiry auto-close.

### Phase 5 — Social & Communication
- **Tasks:** Vybe (Create Post, Like, Share, Save Post, Visit Store, View Product — NO comments/follows), **Preferred Shops** (entity now defined: `preferred_shops`), Messaging (conversations w/ canonical pairs, messages, per-participant `message_reads`), Notifications + preferences (incl. trial-expiry critical type), unread indicators (backend-driven).
- **Depends on:** Phases 1–3.
- **Acceptance:** Scoped access; moderation flags; notification preferences honored; **no comments/follows UI**; unread indicators reflect backend state; preferred_shops list + toggle works.

### Phase 6 — Discovery & SEO (Performance-first)
- **Tasks:** Global search (FTS) over restricted public views, filters/facets, **cursor-based infinite scroll** (dedupe, position preservation, fallback), public SSR store/market/service pages (restricted views only), sitemap/robots, structured data, hreflang, translations for SEO fields, **performance budgets** (LCP < 2.5s etc.), **Core Web Vitals monitoring**, **pull-to-refresh**, **prefetch next batch**, code-splitting for heavy modules (maps/charts/360 AI).
- **Depends on:** Phases 2–5.
- **Acceptance:** Public pages indexable; search <500ms; infinite scroll maintains position on back-nav; only active items indexed; performance budgets met; no full-page reloads between nav items.

### Phase 7 — Admin & Governance
- **Tasks:** Admin dashboard, role/permission model, approvals queue (expansion of minimal Phase 2 queue), moderation queues, category management, brand oversight, audit log viewer, legal acceptance verification (already gating since Phase 2).
- **Depends on:** Phases 2–6.
- **Acceptance:** Role checks enforced; all admin actions audited; legal acceptance recorded per current version; activation only via server.

### Phase 8 — 360 AI
- **Tasks:** Assistant (search augmentation, recommendations, draft copy with human confirmation), guardrails, consent-based logging, audit.
- **Depends on:** Phase 3+ (catalog). Optional/parallel per Decision Log.
- **Acceptance:** Assistive only; never auto-publishes; citations real; logs auditable.

### Phase 9 — Hardening & QA
- **Tasks:** Claude security review, **RLS regression tests** (incl. restricted public-view field allow-list, privileged-column rejection, cross-tenant isolation), performance/Lighthouse, accessibility audit, load testing, PWA install/offline, push (TBD), **low-end Android + slow-network testing**.
- **Depends on:** all phases.
- **Acceptance:** No critical findings; LCP < 2.5s; PWA installable; RLS isolation proven; performance budgets met.

### Phase 10 — Pre-Production & Owner Sign-off
- **Tasks:** Staging on preview, data-seeding scripts (reference data only, no fake PII), runbooks, owner UAT.
- **Acceptance:** Owner approval to proceed; **production deploy only after explicit owner sign-off.**

## 4. Dependencies (critical path)
1. **Subscription payment-collection method** — unresolved; blocks subscription activation/billing start (Phase 2/6). NOT a dependency for buyer purchases (external payment).
2. **30-product pricing boundary** + **trial-activation point** — owner confirmation required; blocks Phase 2 subscription activation logic.
3. **Final language list** — blocks RTL/translation completion in Phase 1.
4. **Auth method** (email only vs + phone OTP) — affects Phase 1.
5. **Search engine** — affects Phase 6 scale.

## 5. Definition of Done (per feature)
- PR open with linked blueprint section.
- Claude review passed (no security/architecture blockers).
- Vitest + Playwright green; **RLS regression test present for data-bearing features**.
- Acceptance criteria from PRD met; manual QA notes attached.
- **Performance budget** (LCP) verified for any public page or list.
- Owner approval before merge to `main` / any production deploy.

## 6. Risk Register (summary)
| Risk | Impact | Mitigation |
|---|---|---|
| Trial billing boundary unconfirmed | Subscription logic churn | Lock pricing only after owner confirms 30-product boundary |
| Scope creep (multi-shop, native apps, buyer gateway) | Slips V1 | Enforce non-goals; architecture leaves room |
| AI hallucination | Trust loss | Drafts-only, human confirmation, no auto-post |
| RLS misconfiguration | Data leak | Explicit cross-tenant + privileged-column tests; restricted public views |
| Translation gaps | UX inconsistency | Fallback + completion backlog |
| Performance over-promising | Reviewer doubt | Validate on low-end Android + slow networks before sign-off |

## 7. Outstanding Approvals Required (gating)
See `SHOPNEKT_DECISION_LOG.md` — items marked **[NEEDS OWNER]**.

*End of Execution Plan (Revision 2).*
