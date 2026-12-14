# ShopNekt V1 — Execution Plan

| Field | Value |
|---|---|
| Product | ShopNekt V1 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT (Revision 1) — pending owner approval** |
| Version | 1.1 |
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
- **Rules:** no production deploy without explicit owner approval; never two agents editing the same branch simultaneously.

## 2. Branching & CI

- Feature branches per task: `feat/<slug>`, `fix/<slug>`.
- All work via Pull Request to `main`; required checks: typecheck, lint, Vitest, Playwright (smoke), Claude review, owner approval.
- Vercel **preview deployments** per PR; production only on approved merge to `main` (or protected `release/*`).

## 3. Phases, Tasks, Dependencies, Acceptance

### Phase 0 — Foundation (no features, enablement)
- **Tasks:** Scaffold Next.js + TS + Tailwind; connect Supabase client; set up Vitest + Playwright; CI pipeline; env config (per CONNECTION_REPORT); design tokens; base layouts.
- **Depends on:** Approved blueprint; Supabase project `uduzwzyinxaektjyivyb`; Vercel `shopnekt` git link.
- **Acceptance:** App boots; CI green; design tokens render; Supabase ping from server succeeds; lint/typecheck pass.

### Phase 1 — Identity, i18n, Design System
- **Tasks:** Auth (signup/login), `profiles`, language switcher + 6-language scaffold (final list TBC), RTL for Arabic, design-system components, splash screen, legal document framework.
- **Depends on:** Phase 0.
- **Acceptance:** Users authenticate; language persists; Arabic RTL correct; splash matches spec; no emoji in UI; components match Design System.

### Phase 2 — Selling Onboarding
- **Tasks:** Product Shop registration wizard, Service Provider registration (category-adaptive), ~20 store templates, image upload + AV, geo/GPS capture, admin approval queue, subscription tiers (Starter TZS 20,000/mo ≤15, Growth TZS 30,000/mo ≤30 — boundary at 30 flagged for owner, Business TZS 50,000/mo 30-50, Unlimited Plus TZS 60,000/mo 50+), payment verification gate.
- **Depends on:** Phases 0–1; payments provider decision + 30-product boundary (Decision Log).
- **Acceptance:** End-to-end seller flow; store hidden until approved AND paid; subscription selected after approval (not before); one-shop rule enforced; distinct shop vs service data models.

### Phase 3 — Commerce
- **Tasks:** Products CRUD, four markets + category trees, cart, checkout, payments/webhooks, orders state machine, refunds, basic seller dashboard.
- **Depends on:** Phase 2; payments.
- **Acceptance:** Order created only after verified payment; RLS isolation; idempotent webhooks; order lifecycle correct.

### Phase 4 — Promotion
- **Tasks:** Brand Showcase (registration, plans TZS 5k/20k/50k, payment, carousel + swipe, expiry automation), Flash Deals, Group Buy (manual seller verification; no expiry/escrow/refund; participant = people).
- **Depends on:** Phases 2–3.
- **Acceptance:** Only verified-active brands in carousel; expired hidden; deal rules enforced; group-buy people-count + seller verification + no auto-expiry.

### Phase 5 — Social & Communication
- **Tasks:** Vybe feed/interactions (**Create Post, Like, Share, Visit Store, View Product, Save Post — NO comments/follows**), Messaging (conversations/messages), Notifications + preferences, Preferred Shops.
- **Depends on:** Phases 1–3.
- **Acceptance:** Scoped access; moderation flags; notification preferences honored; no comments/follows UI; backend-driven unread indicators.

### Phase 6 — Discovery & SEO
- **Tasks:** Global search (FTS), filters/facets, public SSR store/market/service pages, sitemap/robots, structured data, hreflang, translations for SEO fields.
- **Depends on:** Phases 2–5.
- **Acceptance:** Public pages indexable; search <500ms; hreflang correct; only active items indexed.

### Phase 7 — Admin & Governance
- **Tasks:** Admin dashboard, role/permission model, moderation queues, category management, brand oversight, audit log viewer, legal versioning + acceptance records.
- **Depends on:** Phases 2–6.
- **Acceptance:** Role checks enforced; all admin actions audited; legal acceptance gates active.

### Phase 8 — 360 AI
- **Tasks:** Assistant (search augmentation, recommendations, draft copy with human confirmation), guardrails, consent-based logging, audit.
- **Depends on:** Phase 3+ (catalog). **Optional/parallel** per Decision Log.
- **Acceptance:** Assistive only; never auto-publishes; citations real; logs auditable.

### Phase 9 — Hardening & QA
- **Tasks:** Security review (Claude), RLS penetration tests, performance/Lighthouse, accessibility audit, load testing, PWA install/offline, push (TBD).
- **Depends on:** all phases.
- **Acceptance:** No critical findings; LCP <2.5s; PWA installable; RLS isolation proven.

### Phase 10 — Pre-Production & Owner Sign-off
- **Tasks:** Staging on preview, data-seeding scripts (reference data only, no fake PII), runbooks, owner UAT.
- **Acceptance:** Owner approval to proceed; **production deploy only after explicit owner sign-off.**

## 4. Dependencies (critical path)

1. **Payments provider decision** blocks Phases 2 (subscription) & 3 (checkout).
2. **Final language list** blocks Phase 1 completion (RTL/translation completion).
3. **Seller subscription pricing boundary** (30-product overlap flag) blocks Phase 2 subscription logic.
4. **Auth method** (email only vs + phone OTP) affects Phase 1.
5. **Search engine choice** (native PG FTS vs external) affects Phase 6 scale.

## 5. Definition of Done (per feature)

- PR open with linked blueprint section.
- Claude review passed (no security/architecture blockers).
- Vitest + Playwright green; RLS isolation test present for data-bearing features.
- Acceptance criteria from PRD met; manual QA notes attached.
- Owner approval before merge to `main` / any production deploy.

## 6. Risk Register (summary)

| Risk | Impact | Mitigation |
|---|---|---|
| Payments provider delay | Blocks commerce | Decide early; stub with clear interface |
| Scope creep (multi-shop, native apps) | Slips V1 | Enforce non-goals; architecture leaves room |
| AI hallucination | Trust loss | Drafts-only, human confirmation, no auto-post |
| RLS misconfig | Data leak | Explicit cross-tenant tests; defense-in-depth |
| Translation gaps | UX inconsistency | Fallback + completion backlog |

## 7. Outstanding Approvals Required (gating)

See `SHOPNEKT_DECISION_LOG.md` — items marked **[NEEDS OWNER]**.

*End of Execution Plan.*
