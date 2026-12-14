# ShopNekt V1 — Product Requirements Document (PRD)

| Field | Value |
|---|---|
| Product | ShopNekt (social-commerce + services marketplace) |
| Owner | QNEX360 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT (Revision 1) — pending project owner approval** |
| Version | 1.1 |
| Companion docs | `SHOPNEKT_TAD.md`, `SHOPNEKT_DATABASE_DESIGN.md`, `SHOPNEKT_DESIGN_SYSTEM.md`, `SHOPNEKT_EXECUTION_PLAN.md`, `SHOPNEKT_DECISION_LOG.md` |

> **Scope rule for V1:** Describes only functionality confirmed with the project owner. Ambiguous or unconfirmed items are listed in `SHOPNEKT_DECISION_LOG.md` and are **not** silently resolved. This revision incorporates the owner's mandatory corrections from PR #1 review.

---

## 1. Product Vision
ShopNekt is an integrated social-commerce and business marketplace connecting **buyers, product sellers, service providers, and brands**, built under QNEX360.

## 2. Goals (V1)
- Launch a trusted, mobile-first marketplace for Tanzania with TZS pricing.
- Two distinct seller types with **distinct data models**: Product Shops and Service Providers.
- Branded, multi-language, PWA experience.
- "360 AI" assistance and a social layer ("Vybe").
- Admin approval + paid subscription before any seller goes public.
- Secure, auditable, RLS-protected Supabase backend.

## 3. Non-Goals (V1)
- Multiple shops per single seller (architecture allows later; V1 enforces one).
- Native iOS/Android apps (PWA only).
- Logistics/shipping carrier integration (basic location + contact only).
- Live video commerce, auctions, escrow, automatic settlement/refunds.
- Cryptocurrency payments.
- Marketplace-wide RFQ/tender.
- Advanced BI analytics.

## 4. Target Users & Personas
| Persona | Need |
|---|---|
| Buyer | Discover products, services, deals; communicate with sellers |
| Product Seller | Own one shop; list products; receive orders |
| Service Provider | Publish service profile; get discovered locally |
| Brand | Paid showcase placement |
| Admin / Moderator | Approve sellers, moderate, manage categories |

## 5. Platform-Wide Requirements
- Mobile-first PWA, responsive to ~320px.
- Auth via Supabase.
- Payments primarily in **TZS** (integer whole shillings — see §8).
- **Approval + Payment gate:** no seller store/service public until admin approval **and** verified payment.
- **Profile privacy:** personal profiles are private; public pages expose only explicit business information.
- Multi-language (6 proposed); Arabic RTL.
- Content ownership preserved; translations only shown when they exist.

---

## 6. Core Product Modules (A–Y)

### A. Homepage and Navigation
- **Purpose:** Primary entry point with discovery, promotion, and navigation.
- **User roles:** All (guest, buyer, seller, provider, admin).
- **User journey:** Open app → top bar (Logo, Search, Notification Bell with unread indicator, Menu) → bottom navigation (Home, Vybe, Market, Flash Deals, Group Buy, Messages) → homepage body.
- **Homepage body (agreed):**
  1. **Brand Showcase** carousel (active paid brands).
  2. **Start Selling** entry.
  3. **Chat with 360 AI** entry.
  4. **Find Services Near You** entry.
  5. **Four product markets:** Fashion, Electronics, Vehicle, HomeLiving.
- **Functional requirements:** Persistent top bar + bottom nav; backend-driven **unread indicators** (notifications, messages) rendered from server state; server-rendered public sections for SEO.
- **Data requirements:** brand placements, featured markets, `notifications.unread`, `messages` unread counts.
- **Business rules:** Only active paid brands in carousel; unread counts computed server-side and pushed to client.
- **Security:** Public data only; no personal data in SSR HTML; unread counts scoped per authenticated user.
- **Error/edge:** Zero unread → indicator hidden; geo-unavailable → country-level fallback.
- **Acceptance:** All six nav items reachable; unread badges reflect backend state; homepage LCP < 2.5s mobile.

### B. Brand Showcase
- **Purpose:** Paid promotional brand placement in a moving carousel.
- **User roles:** Brand, Admin, Buyer.
- **User journey:** Brand registers → profile → selects plan (TZS 5,000/day, 20,000/week, 50,000/month) → pays → placement live → expires → removed from active carousel, profile retained.
- **Functional requirements:** Brand registration (name, logo, description, industry, location, contacts, optional social/website/store link); plan selection; payment verification; auto-scroll + manual swipe carousel; expiry automation.
- **Data requirements:** `brand_showcases`, `brand_showcase_placements`.
- **Business rules:** Pricing fixed; active only after payment verification; expired placements hidden but profile preserved.
- **Security:** Logo AV scan; admin brand validation.
- **Error/edge:** Payment fails → no placement; expired hidden within one cron tick.
- **Acceptance:** Carousel shows only verified-active brands; profile viewable post-expiry.

### C. Start Selling
- **Purpose:** Onboard users into the two seller paths.
- **User roles:** Buyer → prospective Seller/Provider.
- **User journey:** Tap "Start Selling" → choose **Sell Products** or **Offer Services** → routed to respective registration.
- **Functional requirements:** Path selector; role upgrade; deep-link to Product Shop or Service Provider registration.
- **Data requirements:** `profiles.seller_type`.
- **Business rules:** A user may operate **one** seller entity in V1 (product OR service).
- **Security:** Require auth; prevent privilege escalation.
- **Error/edge:** Existing seller → redirect to dashboard.
- **Acceptance:** Both paths reachable; correct role assigned.

### D. Product Shop Registration
- **Purpose:** Register one product shop for admin approval.
- **User roles:** Product Seller, Admin.
- **User journey (agreed sequence):**
  1. Choose **Sell Products**.
  2. Complete business + shop information.
  3. Select **one of ~20 store templates**.
  4. Upload logo + cover.
  5. Add product categories.
  6. Enter physical business location + GPS.
  7. Add contact information.
  8. Preview store.
  9. **Submit application.**
  10. **Admin approval first** (approve/reject with reason).
  11. **Only after approval** → seller sees **subscription plans** → selects plan → pays.
  12. **Payment verified** → public store becomes active.
- **Functional requirements:** Multi-step wizard; template gallery; image upload; category selection; geocoding/GPS; draft preview; submission; status tracking.
- **Data requirements:** `shops` (incl. `template_id`, `status`, `subscription_id`), `shop_categories`.
- **Business rules:** Exactly **one** shop per owner in V1; public only after `status=approved` AND `subscription_payment_verified=true`; template chosen at registration.
- **Security:** Seller edits only own shop (RLS + server check); image AV; PII minimized.
- **Error/edge:** Rejection with reason + resubmission; GPS denied → manual address; duplicate slug → auto-suffix.
- **Acceptance:** Wizard completes; store hidden until approved + paid; admin can reject with reason.

### E. Service Provider Registration
- **Purpose:** Register a service business for admin approval and local discovery.
- **User roles:** Service Provider, Admin.
- **User journey (agreed sequence):** Choose **Offer Services** → select service category → business info → descriptions → location + GPS → phone/alt phone/email/WhatsApp → working days + hours → photos/facilities/pricing → preview → **submit** → **admin approval first** → **after approval** choose subscription + pay → **payment verified** → profile publicly discoverable.
- **Functional requirements:** Category-adaptive forms; multi-contact; schedule editor; gallery; pricing; preview; status tracking.
- **Data requirements:** `service_providers` (distinct model): category, description, location, contacts, hours, photos, facilities, pricing, `status`, `subscription_id`.
- **Business rules:** Distinct from product shops; public only after approval + verified payment; forms adapt to `service_category`.
- **Security:** RLS per owner; contact data server-protected; image AV.
- **Error/edge:** Category-specific validation; hours overlap; missing WhatsApp → fallback phone.
- **Acceptance:** Profile discoverable via "Find Services Near You" only after approval + paid.

### F. Store Templates (≈20)
- **Purpose:** Fast, on-brand storefront starting point.
- **User roles:** Seller (chooses), Admin (curates).
- **User journey:** Browse gallery → preview → select at registration → applied to public store layout.
- **Functional requirements:** ~20 curated templates; live preview; layout tokens from Design System; category suitability tags.
- **Data requirements:** `store_templates`.
- **Business rules:** Visual/layout preset only; does not change data model; fixed at registration in V1.
- **Security:** Static assets; no executable injection.
- **Error/edge:** Missing → default; corrupt config → fallback.
- **Acceptance:** All ~20 render valid preview; selection persists.

### G. Public WebStores
- **Purpose:** SEO-friendly, publicly browsable storefronts.
- **User roles:** Guest/Buyer (view), Seller (manage).
- **Functional requirements:** SSR public rendering; product grid; about/contact; social share.
- **Data requirements:** `shops`, `products`, `shop_categories`.
- **Business rules:** Only `status=active` stores render publicly; unapproved/pending → 404/"coming soon".
- **Security:** Public read only from **business tables**; no personal-profile data exposed.
- **Error/edge:** Subscription expired → public view disabled with notice.
- **Acceptance:** Active store indexable; inactive returns appropriate state.

### H. Four Product Markets
- **Purpose:** Curated browse: Fashion, Electronics, Vehicle, HomeLiving.
- **User roles:** Buyer, Seller, Admin.
- **User journey:** Open market → filter by category → browse → drill into product.
- **Functional requirements:** Market landing pages; category trees; faceted filtering; search integration.
- **Data requirements:** `markets`, `products.market`, `product_categories`.
- **Business rules:** Products belong to a category mapped to exactly one market; cross-market search allowed globally.
- **Security:** Public read; seller write scoped to own products.
- **Error/edge:** Orphan category → "Uncategorized"; empty market → empty state.
- **Acceptance:** Each market lists only its category products.

### I. Find Services Near You
- **Purpose:** Location-based discovery of service providers.
- **User roles:** Buyer, Service Provider.
- **User journey:** Select location → map/list of nearby providers → filter by category → view profile.
- **Functional requirements:** Geo-query (radius), category filter, distance sort, map + list.
- **Data requirements:** `service_providers.location` (lat/lng), `service_categories`.
- **Business rules:** Only approved + paid providers discoverable; respects location preference.
- **Security:** Coarse location for discovery; exact address revealed on profile per privacy rules.
- **Error/edge:** Location denied → city/country fallback; no results → suggestions.
- **Acceptance:** Nearby providers listed within radius; accurate distance.

### J. 360 AI
- **Purpose:** AI-powered marketplace assistance.
- **User roles:** All.
- **User journey:** Ask 360 AI → guidance, suggestions, or draft content (human review before publish).
- **Functional requirements:** Conversational assistant; search augmentation; listing copy suggestions; support; guardrails.
- **Data requirements:** Conversation logs (with consent), reference to catalog (read-only).
- **Business rules:** AI **drafts only**; published content requires human confirmation; citations to real listings only.
- **Security:** No PII leakage; responses filtered; rate-limited; audited.
- **Error/edge:** Model outage → fallback; never fabricate listings.
- **Acceptance:** Assistive only; never auto-posts; logs auditable.

### K. Vybe
- **Purpose:** Social commerce layer (posts linking to products/stores).
- **User roles:** Buyer, Seller, Provider.
- **User journey:** Create Vybe post → others see it → engage → link to product/store.
- **Supported actions (V1):** **Create Post, Like, Share, Visit Store, View Product, Save Post.**
- **Functional requirements:** Post creation with media; Like; Share; Save (bookmark); post can link to a product or store; feed (discovery); profile view.
- **Explicitly excluded from V1:** Comments and Follows (no follower graph).
- **Data requirements:** `vybe_posts`, `vybe_interactions` (type ∈ {like, share, save}).
- **Business rules:** Public posts only; linked commerce items must be active; moderation flags supported.
- **Security:** Report/block; RLS; abuse detection; no follower-based data leakage.
- **Error/edge:** Broken media → placeholder; deleted user → anonymize posts.
- **Acceptance:** Feed renders; commerce links valid; Like/Share/Save work; no comments/follows UI.

### L. Flash Deals
- **Purpose:** Time-boxed promotional discounts.
- **User roles:** Seller (creates), Buyer (claims), Admin.
- **User journey:** Seller creates deal → appears in deals surface → buyer claims/purchases during window → expires.
- **Functional requirements:** Deal editor, scheduling, inventory cap, countdown, aggregation page.
- **Data requirements:** `flash_deals`.
- **Business rules:** Only for active products; end time enforced; cap respected.
- **Security:** Seller scoped to own products; prevent negative price.
- **Error/edge:** Deal ends mid-cart → honor price until checkout close (TBD); cap reached → sold out.
- **Acceptance:** Active deals list; expired hidden; cap enforced.

### M. Group Buy
- **Purpose:** Collective purchasing for discounted bulk, with **manual seller verification**.
- **User roles:** Seller (creator/verifier), Buyer (participant).
- **Corrected workflow:**
  1. Seller selects a product and sets **group pricing**.
  2. Buyers **join** the group buy (participant count = **number of people**, not units).
  3. Joining **does not constitute payment**.
  4. Buyers **follow the seller-provided payment instructions** (e.g., bank/转账/M-Pesa).
  5. Buyer submits **"I've Paid"**.
  6. **Seller manually verifies** the payment.
  7. **No mandatory expiry timer.**
  8. **No automatic settlement, escrow, or refund** mechanisms.
- **Functional requirements:** Group buy creation (product, group price, target people), participant list, "I've Paid" submission, seller verification action, progress indicator (people joined / target).
- **Data requirements:** `group_buys` (product_id, group_price, target_people, current_people, status), `group_buy_participants` (buyer_id, joined_at, paid boolean, verified_by, verified_at).
- **Business rules:** `current_people` increments per unique buyer; `paid` set by buyer, `verified` set only by seller; fulfillment handled outside the platform.
- **Security:** Participant privacy; only group creator can verify; RLS.
- **Error/edge:** Buyer marks paid but seller rejects → status "disputed"/re-submit; no auto-refund.
- **Acceptance:** People-count logic correct; seller verification gates "verified" state; no expiry auto-close.

### N. Orders and Payments
- **Purpose:** Checkout, order lifecycle, payment verification.
- **User roles:** Buyer, Seller, Admin.
- **User journey:** Cart → checkout → pay (TZS) → payment verified → order created → fulfill → complete.
- **Functional requirements:** Cart, checkout, payment integration, order state machine, invoices, refunds/cancellations.
- **Data requirements:** `orders`, `order_items`, `payments`, `subscriptions`.
- **Business rules:** Order confirmed only after payment verification; status transitions enforced.
- **Security:** Use provider tokens; no raw card data; RLS; idempotent payments.
- **Error/edge:** Webhook retry/idempotency; failed payment → no order.
- **Acceptance:** Payment→order atomic; statuses correct; audit trail.

### O. Messaging
- **Purpose:** Buyer↔seller/business communication.
- **User roles:** Buyer, Seller, Provider.
- **Functional requirements:** 1:1 conversations, history, read receipts, media, notifications.
- **Data requirements:** `conversations`, `messages`.
- **Business rules:** Participants only; spam controls.
- **Security:** Access scoped; RLS; rate limiting.
- **Error/edge:** Offline → queue; blocked → no delivery.
- **Acceptance:** Messages deliver; history persists; scoped access.

### P. Notifications
- **Purpose:** Inform users of orders, messages, deals, approvals.
- **User roles:** All.
- **Functional requirements:** Notification center, preferences, channels (in-app, email, push), batching; drives homepage unread indicators.
- **Data requirements:** `notifications`, `notification_preferences`.
- **Business rules:** Respect preferences; critical (payment/approval) not suppressible.
- **Security:** No PII in push payloads; RLS.
- **Error/edge:** Delivery failure → retry; unsubscribe honored.
- **Acceptance:** Preferences honored; critical alerts always sent.

### Q. Preferred Shops
- **Purpose:** Bookmark favorite stores.
- **User roles:** Buyer.
- **Functional requirements:** Toggle, list view, quick access.
- **Data requirements:** `preferred_shops`.
- **Business rules:** Buyer-only; duplicates ignored.
- **Security:** RLS per buyer.
- **Error/edge:** Shop removed → entry hidden.
- **Acceptance:** List reflects favorites.

### R. Seller Dashboard
- **Purpose:** Manage shop/products/orders/subscriptions.
- **User roles:** Product Seller, Service Provider.
- **User journey:** Login → dashboard → manage listings, orders, subscription, basic stats, messages, **Group Buy verification**.
- **Functional requirements:** Listing CRUD, order management, subscription status, group-buy payment verification queue, basic stats, profile edit.
- **Data requirements:** `shops`/`service_providers`, `products`, `orders`, `subscriptions`, `group_buy_participants`.
- **Business rules:** Scoped to owner; public actions only after approved + paid.
- **Security:** RLS; server validation; no cross-seller data.
- **Error/edge:** Concurrent edits → optimistic UI.
- **Acceptance:** Full lifecycle manageable.

### S. Admin Dashboard
- **Purpose:** Platform governance.
- **User roles:** Admin, Moderator.
- **Functional requirements:** Approval queues (seller approvals, content moderation, brand validation), user/store management, category management, analytics, audit viewer.
- **Data requirements:** All entities + `audit_logs`, `admin_roles`.
- **Business rules:** Role-based permissions; destructive actions require reason + log.
- **Security:** Strict RLS/admin checks; all actions audited.
- **Error/edge:** Accidental reject → re-open; audit immutable.
- **Acceptance:** Queues functional; audit complete.

### T. Search and Discovery
- **Purpose:** Global search across products, services, stores, brands.
- **User roles:** All.
- **Functional requirements:** Full-text search, filters, ranking, faceted results.
- **Data requirements:** Search indexes over `products`, `service_providers`, `shops`, `brand_showcases`.
- **Business rules:** Only public/active items indexed; respects language.
- **Security:** No private data indexed; rate limit.
- **Error/edge:** No results → suggestions; abuse → CAPTCHA.
- **Acceptance:** Relevant results; fast.

### U. Language System
- **Purpose:** Six selectable interface languages with RTL for Arabic.
- **User roles:** All.
- **User journey:** Select language (pre/post login) → UI/notifications/forms translate → preference saved.
- **Functional requirements:** i18n framework, switcher, RTL for Arabic, per-locale translations, fallback.
- **Data requirements:** `languages`, `translations`, `profiles.language`.
- **Business rules:** 6 proposed languages (final TBC); never fabricate; show original when no translation.
- **Security:** Locale injection-safe.
- **Error/edge:** Missing translation → fallback; RTL flip only for Arabic.
- **Acceptance:** All switch correctly; Arabic RTL; no fabricated content.

### V. User Profile and Settings
- **Purpose:** Personal account management (**private**).
- **User roles:** Buyer (primary), Seller/Provider (extends).
- **Privacy model (mandatory):**
  - **Personal profiles are private.** Personal account data (email, phone, private address, DOB, auth/session data) lives in `profiles`/auth and is **never** exposed via public profile queries or SSR pages.
  - **Public business information is stored and exposed separately**, in `shops` / `service_providers` (logo, cover, business name, business description, business location, business contacts, hours, pricing). Public pages read **only** from these business tables.
- **User journey:** Manage security, password, sessions, notification/location/language/appearance/privacy, delete account.
- **Functional requirements:** Profile edit, password change, session list/revoke, preference toggles, account deletion.
- **Data requirements:** `profiles` (private), `auth.sessions`, `notification_preferences`.
- **Business rules:** Personal data private; public pages show only explicit business info.
- **Security:** Re-auth for sensitive changes; RLS (self-only on `profiles`); server-side enforcement.
- **Error/edge:** Active sessions after delete → revoked; recovery window (TBD).
- **Acceptance:** Settings functional; **no personal account info leaks to public/SSR**.

### W. Legal and Privacy Centre
- **Purpose:** Versioned legal documents + acceptance records.
- **User roles:** All (view), Admin (publish).
- **Functional requirements:** Document store, versioning, acceptance tracking, links from signup/checkout.
- **Data requirements:** `legal_documents`, `legal_acceptances`.
- **Business rules:** Required docs accepted before selling; immutable versions.
- **Security:** Public read; tamper-evident.
- **Error/edge:** New version → re-accept prompt.
- **Acceptance:** Versioning + acceptance recorded.

### X. PWA and Mobile Experience
- **Purpose:** Installable, offline-capable mobile web app.
- **User roles:** All.
- **Functional requirements:** Manifest, service worker, offline shell, push (TBD), responsive.
- **Business rules:** Core browse offline; transactions require online.
- **Security:** SW from trusted origin; no secret in client cache.
- **Error/edge:** Cache stale → background refresh.
- **Acceptance:** Installable; Lighthouse PWA pass.

### Y. SEO and Internationalization
- **Purpose:** Public discoverability + localized public content.
- **User roles:** Beneficiaries.
- **Functional requirements:** SSR/SSG for public pages, sitemaps, structured data, hreflang, localized slugs/metadata.
- **Business rules:** Only active public items indexed; hreflang for supported languages.
- **Security:** No private data in sitemap/metadata.
- **Error/edge:** Unpublished → noindex.
- **Acceptance:** Public pages indexable; hreflang correct.

---

## 7. Seller Subscription Plans (pricing confirmed)

Subscription is selected **only after admin approval**; store goes public **only after payment verification**.

| Tier | Product count | Monthly price (TZS) |
|---|---|---|
| Starter | Up to 15 products | **TZS 20,000** / month *(owner wrote "TZS 2,0000/month" — assumed 20,000; **flagged for confirmation**)* |
| Growth | Up to 30 products | TZS 30,000 / month |
| Business | 30–50 products | TZS 50,000 / month |
| Unlimited Plus | 50+ products | TZS 60,000 / month |

**Boundary flag (owner confirmation required):** The "Up to 30" (≤30) tier and the "30–50" (≥30) tier **overlap at exactly 30 products**. Confirm whether 30 products falls in the TZS 30,000 tier or the TZS 50,000 tier.
Storage: integer TZS whole units (see §8).

## 8. Monetary Units (financial data)
- **Canonical unit:** **integer TZS (whole Tanzanian shillings).** The Tanzanian shilling has no fractional subunit in practical use, so amounts are stored and displayed as whole shillings — **no "TZS cents".**
- **Storage:** `bigint` whole TZS. Display formats the integer with thousands separators (e.g., `20000` → "TZS 20,000").
- **Mapping:** displayed price = stored integer exactly; **no division/multiplication**, therefore **no rounding errors**.
- **Validation:** server rejects non-integer or negative amounts; prices entered in TZS integers only.

## 9. Cross-Cutting Business Rules
1. **Approval + Payment gate:** no shop/service public until `approved` AND payment verified.
2. **One seller entity per user in V1** (product OR service).
3. **Distinct data models** for product shops vs service providers.
4. **Brand pricing** fixed: TZS 5,000/day, 20,000/week, 50,000/month.
5. **Seller subscription pricing** as §7 (boundary at 30 flagged).
6. **Profile privacy:** personal profiles private; public business info separate.
7. **No fabricated translations.**
8. **Privileged keys never in browser.**
9. **All admin/seller actions audited.**
10. **Vybe V1:** no comments, no follows.
11. **Group Buy:** manual seller verification; no expiry/escrow/refund automation.

## 10. Outstanding Questions
Only genuinely unresolved items remain (full list + confirmed decisions in `SHOPNEKT_DECISION_LOG.md`). Primary blockers: **payments provider for TZS**, **final 6-language list**, and the **30-product pricing boundary**.

*End of PRD (Revision 1).*
