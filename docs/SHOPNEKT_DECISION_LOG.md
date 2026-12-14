# ShopNekt V1 — Decision Log

| Field | Value |
|---|---|
| Product | ShopNekt (QNEX360) |
| Author | Lead Software Architect (ARENA AI) |
| Status | **Living document — pending owner ratification** |
| Version | 2.0 |

> This log records **confirmed decisions** and **genuinely unresolved questions**. Confirmed requirements are **not** presented as open items. Nothing is silently finalized.

---

## 1. Confirmed Decisions (from owner — do NOT re-ask)

### Environment (Assignment 1)
| # | Decision | Evidence |
|---|---|---|
| E1 | GitHub repo `travexmall15-gif/shopnekt`, default branch `main` | Verified via `gh` |
| E2 | Supabase project **`shopnekt`** — **intended ref `qpaoqpsfxqbbepxqvvkf`** (owner-verified intended project). The legacy ref `uduzwzyinxaektjyivyb` is **retired**: it must not be used or presented as the intended project. | Corrected 2026-12-14 |
| E3 | Canonical Vercel project = **`shopnekt`** (`prj_C6xanfvgxFGGKHSGE73NG7EDK1RM`) | Owner selection — corrected 2026-12-14 (the earlier ref `prj_5m56AsgFKYwrwBSann0xnRZwebGI` is not a resolvable project; do not use it) |
| E4 | Git link to the repo — **already in place** (canonical project is git-linked to `travexmall15-gif/shopnekt`, `productionBranch: main`) | Verified 2026-12-14 |
| E5 | Public anon/publishable key for client (set via Vercel env vars, never committed) | Supabase keys (public-safe) — value intentionally withheld from public documentation |
| E6 | Service-role key / JWT secret / DB password are **server-only**, never in `NEXT_PUBLIC_*` | Security rule |

### Product / Architecture (Blueprint + PR #1 revision + Revision 2)
| # | Decision |
|---|---|
| A1 | Stack: **Next.js (App Router) + TypeScript + Supabase (Postgres/Auth/Storage) + RLS + Vercel + Vitest + Playwright**. Modular monolith. |
| A2 | Distinct seller data models: **Product Shops** (`shops`) vs **Service Providers** (`service_providers`). |
| A3 | **One seller entity per user in V1**; schema allows multiple shops later without rebuild. |
| A4 | Seller goes public **only after admin approval AND provisioning (free trial or active subscription)** (Approval + Subscription gate). |
| A5 | Brand Showcase pricing fixed: **TZS 5,000/day, 20,000/week, 50,000/month**; expired placements hidden, brand profile retained. |
| A6 | Four product markets: **Fashion, Electronics, Vehicle, HomeLiving**. Services discovered separately via "Find Services Near You". |
| A7 | Languages: 6 **proposed** (English, Kiswahili, Arabic, French, Portuguese, Hausa) — **final list pending owner confirmation**. |
| A8 | **No fabricated translations**; show original when no translation exists. |
| A9 | Brand identity: logo **Concept 3 (flowing S)**; gradient **#E6007A → #6A0DAD**; white symbol on purple icon; white/light UI; **Inter**. |
| A10 | **No emoji anywhere in the UI**; **no dark-blue primary buttons**. |
| A11 | Splash: white bg, small centered S-symbol (no wordmark), 2 animated dots, small `qnex360` text bottom. |
| A12 | Personal profiles **private**; public business info (`shops`, `service_providers`) stored and exposed separately via **restricted public views** (no personal data in public responses). |
| A13 | Vybe V1 supported actions: **Create Post, Like, Share, Visit Store, View Product, Save Post.** **Comments and Follows removed from V1.** |
| A14 | Group Buy workflow (manual): seller sets group price → participant count = people → joining is not payment → buyers follow seller-provided payment instructions → buyers submit "I've Paid" → seller manually verifies → **no mandatory expiry timer; no auto-settlement/escrow/refund**. |
| A15 | Seller subscription pricing (**PROPOSED — PENDING FINAL OWNER CONFIRMATION**; owner clarified these as the correct/tier values, NOT finalized): **Starter ≤15 → TZS 20,000/month; Growth ≤30 → TZS 30,000/month; Business 30–50 → TZS 50,000/month; Unlimited Plus >50 (50+) → TZS 60,000/month.** All labeled PROPOSED. The **30-product boundary remains unresolved**; nothing silently assigns it. |
| A16 | Homepage (agreed): logo + search + notification bell + menu; nav Home/Vybe/Market/Flash Deals/Group Buy/Messages; Brand Showcase; Start Selling; Chat with 360 AI; Find Services Near You; four markets; **backend-driven unread indicators**. |
| A17 | Seller registration sequence (agreed): choose Sell Products or Offer Services → **Product sellers register one shop only in V1** → Product shop has ~20 selectable templates → Service uses category-adaptive forms → **Submit** → **Admin approval first** → **Subscription only after approval** → **Payment-verified provisioning before public publication**. |
| A18 | No production deploy without explicit owner approval; no two agents on the same branch; ARENA AI = implementer, CLAUDE = reviewer/auditor, Owner = final authority. |
| A19 | Money stored as **integer TZS whole units** (no fractional subunit, no "TZS cents"); displayed price = stored integer exactly. |
| A20 | Personal account settings: password mgmt, login sessions, notification/location/language/appearance/privacy, account deletion — all private. |
| A21 | **Two-month free trial** for seller subscriptions: plans visible with **"FREE FOR 2 MONTHS"**; **no fee deducted during trial**; tracked trial status/start/expiry/billing status; **seller notified before trial expiry**; billing begins after trial. **Trial activation point flagged for owner confirmation** (proposed: when the business is approved, payment requirements are satisfied where applicable, and the store/service profile becomes public). |
| A22 | **External buyer-to-seller payments in V1** — ShopNekt does **NOT** process buyer purchase payments; no wallet/escrow/funds-holding/buyer payment gateway; sellers add **payment numbers (Lipa Namba or other supported direct payment details)** + instructions; sellers manage/update their own payment details (associated with the correct seller/store); buyer selects product → places order → ShopNekt displays seller payment instructions/number → **buyer pays directly** → buyer submits payment confirmation/reference → seller manually verifies → seller updates order payment-confirmation status → seller proceeds with fulfilment. **Order status ≠ payment-confirmation status. Payment confirmation auditable.** Group Buy follows the same direct-payment principle. **Subscription billing is a separate system** and is NOT conflated with buyer external payments. No subscription payment provider invented. |
| A23 | **Performance / social feed UX** (Instagram/Facebook-grade) — fast initial render; **no full-page reloads** between Home/Vybe/Market/Flash Deals/Group Buy; **infinite scrolling** (cursor pagination, batches, dedupe, position preservation, graceful fallback); prefetch next batch; **responsive/lazy-loaded images** with CDN/caching; **pull-to-refresh** on mobile; performance budgets; bundle minimization; code-splitting; N+1 avoidance; **Core Web Vitals monitoring**; low-end Android + slow-network testing. **No sacrifice of security, data correctness, or accessibility for speed.** |
| A24 | **Claude audit corrections accepted** — DB-enforced seller activation; preferred_shops entity; CHECK constraints on all state columns; atomic inventory reservation; flash-deal claim limits (atomic); group-buy people counting (derived/atomic); idempotent operations; restricted public views (field allow-list); legal-acceptance gates before selling; **RLS regression tests on every data-bearing phase**. |

---

## 2. Assumptions Requiring Approval
| # | Assumption | Why unresolved |
|---|---|---|
| AS1 | **Branch handling:** work kept on session branch `arena/19d4ae66-shopnekt`, PR opened from it (platform constraint). "Separate documentation branch" intent satisfied. | Session/platform rule vs. brief wording. |
| AS2 | TZS is primary currency; multi-currency deferred. | Confirm no USD/EUR needed in V1. |
| AS3 | Light theme only in V1 (dark mode deferred). | Confirm. |
| AS4 | Reference/seed data only (no fake PII, no fabricated listings) during development. | Confirm. |
| AS5 | Realtime not required for V1 chat (polling acceptable). | Confirm. |

---

## 3. ⭐ Genuinely Unresolved Questions — only remaining

> Confirmed requirements are NOT listed here.

1. **[BLOCKER] Subscription payment-collection method** — which provider/method (not invented here). Blocks subscription activation/billing start.
2. **[BLOCKER] 30-product pricing boundary** — does a 30-product seller fall under Growth (TZS 30,000, "≤30") or Business (TZS 50,000, "30–50")?
3. **[BLOCKER] Trial activation point** — at approval, at provisioning, or at public-activation? (Proposed: business approved + payment requirements satisfied where applicable + store/service profile public.)
4. **[BLOCKER] Final 6-language list** — confirm English, Kiswahili, Arabic, French, Portuguese, Hausa (incl. Hausa)?
5. **Auth methods** — email/password only, or also phone OTP / social login in V1?
6. **Admin hardening** — require MFA/SSO for admin/moderator?
7. **Search engine** — native PG FTS for V1, or external (Meilisearch/Algolia) early?
8. **Group Buy fulfillment/delivery + refund path** — who performs fulfilment/delivery once seller verifies? (No auto-settlement/refund by design.)
9. **Group Buy "I've Paid" UX** — dashboard-only, or in-app notification + seller queue?
10. **Legal acceptance scope** — which docs required at each gate (Before selling vs registration vs checkout)?
11. **Double Vercel projects** — `shopnekt-z1sx` and `shopnekt01-z1sx` (existing, prod-promoted): keep, rename, or delete?
12. **Stale Vercel env secrets** — rotate/remove on re-point? (Requires owner authorization.)
13. **Custom domain** for ShopNekt launch (e.g., shopnekt.com) vs Vercel default?
14. **Analytics** — PostHog/Plausible required in V1, or defer?
15. **vybe "Save Post"** — bookmark vs saved-for-later collection?
16. **Flash Deal price-honor** — honor discounted price until checkout closes, or cancel?
17. **50+ boundary semantics** — is Unlimited Plus "more than 50" (strictly >50) or "50+" (incl. 50)?

---

## 4. Change History

| Date | Change |
|---|---|
| 2026-12-14 | Initial blueprint documents authored (PR #1). |
| 2026-12-14 | **Revision 1:** Vybe actions corrected; Group Buy corrected (manual verification, people count, no expiry/escrow/refund); seller subscription pricing added (30-product boundary flagged); profile privacy separated; homepage spec completed; financial unit corrected to integer TZS; seller registration sequence preserved; connection report clarified; decision log updated so confirmed requirements are not re-asked. |
| 2026-12-14 | **Revision 2 (THIS):** Seller subscription pricing corrected to TZS 20,000/30,000/50,000/60,000 tiers with all values labeled **PROPOSED — PENDING FINAL OWNER CONFIRMATION**; added the **two-month free-trial** requirements (visibility, tracking, no trial fee, notification before expiry, billing after trial, activation point flagged); added the **external buyer-to-seller payment** architecture (no buyer payment gateway, seller payment numbers/instructions, seller manual verification, order status ≠ payment confirmation status, auditable confirmation, separate from subscription billing); added **fast-loading / infinite-scroll / performance UX** requirements; applied **all Claude audit corrections** (DB-enforced activation, preferred_shops entity, CHECK constraints, atomic inventory/flash-deal/group-buy, idempotent operations, restricted public views, legal acceptance gates, RLS regression tests); current-state semantics confirmed (no silently finalized prices). |

*End of Decision Log.*
