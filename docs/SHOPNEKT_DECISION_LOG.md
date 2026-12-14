# ShopNekt V1 — Decision Log

| Field | Value |
|---|---|
| Product | ShopNekt (QNEX360) |
| Author | Lead Software Architect (ARENA AI) |
| Status | **Living document — awaiting owner ratification** |
| Version | 1.2 |

> This log records **confirmed decisions** and **genuinely unresolved questions**. Confirmed requirements are **not** presented as open items.

---

## 1. Confirmed Decisions (from owner — do NOT re-ask)

### Environment (Assignment 1)
| # | Decision | Evidence |
|---|---|---|
| E1 | GitHub repo `travexmall15-gif/shopnekt`, default branch `main` | Verified via `gh` |
| E2 | New Supabase project **`shopnekt`** (ref `uduzwzyinxaektjyivyb`, us-east-1, PG 17, Free, ACTIVE_HEALTHY) | Created |
| E3 | Canonical Vercel project = **`shopnekt`** (`prj_5m56AsgFKYwrwBSann0xnRZwebGI`) | Owner selection |
| E4 | Git link to the repo to be completed via **Vercel dashboard** (non-destructive) | Owner choice |
| E5 | Public anon/publishable key for client: `sb_publishable_FKNVnWezvxs5_YAA99N80g_od592wjQ` | Supabase keys (public-safe) |
| E6 | Service-role key / JWT secret / DB password are **server-only**, never in `NEXT_PUBLIC_*` | Security rule |

### Product / Architecture (Blueprint + PR #1 revision)
| # | Decision |
|---|---|
| A1 | Stack: **Next.js (App Router) + TypeScript + Supabase (Postgres/Auth/Storage) + RLS + Vercel + Vitest + Playwright**. Modular monolith. |
| A2 | Distinct seller data models: **Product Shops** (`shops`) vs **Service Providers** (`service_providers`). |
| A3 | **One seller entity per user in V1**; schema allows multiple shops later without rebuild. |
| A4 | Seller goes public **only after admin approval AND verified payment** (Approval + Payment gate). |
| A5 | Brand Showcase pricing fixed: **TZS 5,000/day, 20,000/week, 50,000/month**; expired placements hidden, brand profile retained. |
| A6 | Four product markets: **Fashion, Electronics, Vehicle, HomeLiving**. Services discovered separately via "Find Services Near You". |
| A7 | Languages: 6 **proposed** (English, Kiswahili, Arabic, French, Portuguese, Hausa) — **final list pending owner confirmation** (not a confirmed item). |
| A8 | **No fabricated translations**; show original when no translation exists. |
| A9 | Brand identity: logo **Concept 3 (flowing S)**; gradient **#E6007A → #6A0DAD**; white symbol on purple icon; white/light UI; **Inter**. |
| A10 | **No emoji anywhere in the UI**; **no dark-blue primary buttons**. |
| A11 | Splash: white bg, small centered S-symbol (no wordmark), 2 animated dots, small `qnex360` text bottom. |
| A12 | Personal profiles **private**; public business info (`shops`, `service_providers`) stored and exposed separately. **Never** expose personal account data via public profile queries or SSR pages. |
| A13 | Vybe V1 supported actions: **Create Post, Like, Share, Visit Store, View Product, Save Post.** **Comments and Follows removed from V1.** |
| A14 | Group Buy workflow (manual): seller sets group price → participant count = people → joining is not payment → buyers follow seller-provided payment instructions → buyers submit "I've Paid" → seller manually verifies → **no mandatory expiry timer; no auto-settlement/escrow/refund**. |
| A15 | Seller subscription pricing (confirmed): **≤ 15 products → TZS 20,000/month; ≤ 30 products → TZS 30,000/month; 30–50 products → TZS 50,000/month; 50+ products / Unlimited Plus → TZS 60,000/month.** ("TZS 2,0000/month" interpreted as 20,000; **30-product boundary flagged** — see unresolved #Q1.) |
| A16 | Homepage (agreed): logo + search + notification bell + menu; nav Home/Vybe/Market/Flash Deals/Group Buy/Messages; Brand Showcase; Start Selling; Chat with 360 AI; Find Services Near You; four markets; **backend-driven unread indicators**. |
| A17 | Seller registration sequence (agreed): choose Sell Products or Offer Services → **Product sellers register one shop only in V1** → Product shop has ~20 selectable templates → Service uses category-adaptive forms → **Submit** → **Admin approval first** → **Subscription only after approval** → **Payment verification** → public only after approval + verified payment. |
| A18 | No production deploy without explicit owner approval; no two agents on the same branch; ARENA AI = implementer, CLAUDE = reviewer/auditor, Owner = final authority. |
| A19 | Money stored as **integer TZS whole units** (no fractional subunit, no "TZS cents"); displayed price = stored integer exactly. |
| A20 | Personal account settings: password mgmt, login sessions, notification/location/language/appearance/privacy, account deletion — all private. |

---

## 2. Assumptions Requiring Approval
| # | Assumption | Why unresolved |
|---|---|---|
| AS1 | **Branch handling:** work kept on session branch `arena/19d4ae66-shopnekt`, PR opened from it (platform constraint). "Separate documentation branch" intent (docs not on main) satisfied. | Session/platform rule vs. brief wording. |
| AS2 | TZS is primary currency; multi-currency deferred. | Confirm no USD/EUR needed in V1. |
| AS3 | Light theme only in V1 (dark mode deferred). | Confirm. |
| AS4 | Reference/seed data only (no fake PII, no fabricated listings) during development. | Confirm. |
| AS5 | Realtime not required for V1 chat (polling acceptable). | Confirm. |

---

## 3. ⭐ Genuinely Unresolved Questions — only remaining

> Items confirmed above are NOT listed here.

1. **[BLOCKER] Payments provider for TZS** — which provider(s)? (e.g., Flutterwave, M-Pesa/Tigo Pesa, SELCOM). Gates Phases 2–3.
2. **[BLOCKER] Seller subscription 30-product boundary** — the "≤ 30" (Growth, TZS 30,000) and "30–50" (Business, TZS 50,000) tiers overlap at exactly 30 products. Confirm whether 30 products falls in the TZS 30,000 tier or the TZS 50,000 tier.
3. **[BLOCKER] Final 6-language list** — confirm English, Kiswahili, Arabic, French, Portuguese, Hausa (incl. Hausa)? Any add/remove?
4. **Auth methods** — email/password only, or also phone OTP / social login in V1?
5. **Admin hardening** — require MFA/SSO for admin/moderator?
6. **Search engine** — accept native PG FTS for V1, or provision external search (Meilisearch/Algolia) early?
7. **Group Buy settlement/fulfillment** — who performs fulfillment/delivery once seller verifies? Refund path outside platform? (No auto-refund by design.)
8. **Group Buy seller verification UI** — does seller action via dashboard only, or in-app notification?
9. **"Start Selling" gating** — must buyer accept legal documents (ToS/Privacy/Seller Agreement) before registration? Which docs are required at each gate?
10. **Double Vercel projects** — `shopnekt-z1sx` and `shopnekt01-z1sx` (existing, prod-promoted): keep, rename, or delete?
11. **Stale Vercel env secrets** — existing `shopnekt` project holds service-role/JWT secrets for an older Supabase project; rotate/remove on re-point? (Requires your authorization.)
12. **Custom domain** for ShopNekt launch (e.g., shopnekt.com) vs Vercel default? Needed for Auth `site_url` + SEO.
13. **Analytics** — PostHog/Plausible required in V1, or defer?
14. **vybe "Save Post"** — does Save Post mean "bookmark" (`preferred`), or a saved-for-later collection?
15. **Flash Deals price-honor** — if a deal ends mid-checkout, honor discounted price until checkout closes? (Or cancel?)

---

## 4. Change History

| Date | Change |
|---|---|
| 2026-12-14 | Initial blueprint documents authored (PR #1). |
| 2026-12-14 | **Revision 1:** Vybe actions corrected (comments/follows removed); Group Buy corrected (manual verification, people count, no expiry/escrow/refund); seller subscription pricing added (30-product boundary flagged); profile privacy separated (personal vs public business); homepage spec completed; financial unit corrected to integer TZS; seller registration sequence preserved (approval→subscription→payment→publication); connection report clarified; decision log updated so confirmed requirements are not re-asked. |

*End of Decision Log.*
