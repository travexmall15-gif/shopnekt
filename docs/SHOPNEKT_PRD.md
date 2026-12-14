# ShopNekt V1 — Product Requirements Document (PRD)

| Field | Value |
|---|---|
| Product | ShopNekt (social-commerce + services marketplace) |
| Owner | QNEX360 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT (Revision 2) — pending owner approval** |
| Version | 2.0 |
| Companion docs | `SHOPNEKT_TAD.md`, `SHOPNEKT_DATABASE_DESIGN.md`, `SHOPNEKT_DESIGN_SYSTEM.md`, `SHOPNEKT_EXECUTION_PLAN.md`, `SHOPNEKT_DECISION_LOG.md` |

> **Scope rule for V1:** Describes functionality confirmed with the project owner. Ambiguous or unconfirmed items are listed in `SHOPNEKT_DECISION_LOG.md` and are **not** silently resolved. This revision incorporates the owner's Revision-2 clarifications (subscription pricing, two-month free trial, external buyer-to-seller payments, performance UX, and the Claude audit corrections).

---

## 1. Product Vision
ShopNekt is an integrated social-commerce and business marketplace connecting **buyers, product sellers, service providers, and brands**, built under QNEX360. It unifies e-commerce storefronts, service discovery, social commerce ("Vybe"), group purchasing, promotional deals (Flash Deals + Brand Showcase), business communication, and AI-assisted marketplace help (360 AI).

## 2. Goals (V1)
- Launch a trusted, mobile-first, fast-loading PWA for Tanzania with TZS pricing.
- Two distinct seller types (Product Shops / Service Providers) with **distinct data models**.
- **External buyer-to-seller payments**: ShopNekt does NOT process buyer purchase payments in V1.
- A two-month free trial for seller subscriptions before billing begins.
- Branded, multi-language (6 proposed), RTL-capable interface.
- Admin approval + paid subscription before any seller goes public.
- Fast, Instagram/Facebook-grade loading and feed experience.
- Secure, auditable, RLS-protected Supabase backend.

## 3. Non-Goals (V1)
- Multiple shops per single seller (architecture allows later; V1 enforces one).
- Native iOS/Android apps (PWA only).
- Logistics/shipping carrier integration (basic location + contact only).
- Live video commerce, auctions, escrow, automatic settlement/refunds.
- **No ShopNekt wallet, no escrow, no holding of customer funds, no buyer purchase-payment gateway integration in V1.**
- Cryptocurrency payments.
- Marketplace-wide RFQ/tender.
- Advanced BI analytics.

## 4. Target Users & Personas
| Persona | Need |
|---|---|
| Buyer | Discover products/services/deals; communicate with sellers; pay sellers directly |
| Product Seller | Own one shop; list products; receive orders; manage payment details |
| Service Provider | Publish service profile; get discovered locally; manage payment details |
| Brand | Paid showcase placement |
| Admin / Moderator | Approve sellers, moderate, manage categories |

## 5. Platform-Wide Requirements
- Mobile-first PWA, responsive to ~320px; **fast initial render + infinite scrolling** (see §8) — must feel continuous, not like a repeated full-page reload.
- Auth via Supabase.
- Payments in **TZS** — **integer whole shillings** (see §9).
- **Approval + subscription gate:** no shop/service is public until admin approval **and** its subscription is provisioned (trial or active). (See §7.)
- **Profile privacy:** personal profiles are private; public pages expose only explicit, allow-listed business information.
- **External buyer-to-seller payments only** for V1 buyer purchases (see §6 / §8). ShopNekt does not process buyer purchase payments.
- Multi-language (6 proposed); Arabic RTL.
- Content ownership preserved; translations only shown when they exist.
- **Legal acceptance gates** before selling (see §6 W).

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
- **Functional requirements:** Persistent top bar + bottom nav; backend-driven **unread indicators** (notifications, messages) rendered from server state; server-rendered above-the-fold content for fast initial render and SEO.
- **Data requirements:** brand placements, featured markets, `notifications.unread`, `messages` unread counts.
- **Business rules:** Only active paid brands in carousel; unread counts computed server-side and pushed to client; first paint prioritizes above-the-fold (no full marketplace load at startup — see §8).
- **Security:** Public data only; no personal data in SSR HTML; unread counts scoped per authenticated user.
- **Error/edge:** Zero unread → indicator hidden; geo-unavailable → country-level fallback; skeleton states while loading (§8).
- **Acceptance:** All six nav items reachable; unread badges reflect backend state; homepage LCP < 2.5s on mid-range mobile; no full-page reload between nav items.

### B. Brand Showcase
- **Purpose:** Paid promotional brand placement in a moving carousel.
- **User roles:** Brand, Admin, Buyer.
- **User journey:** Brand registers → profile → selects plan (TZS 5,000/day, 20,000/week, 50,000/month) → pays → placement live → expires → removed from active carousel, profile retained.
- **Functional requirements:** Brand registration (name, logo, description, industry, location, contacts, optional social/website/store link); plan selection; payment verification; auto-scroll + manual swipe carousel (pause on hover/interaction/reduced-motion); expiry automation (cron) with `active` derived, not hand-maintained.
- **Data requirements:** `brand_showcases`, `brand_showcase_placements`.
- **Business rules:** Pricing fixed; active only after payment verified; expired placements hidden but profile preserved.
- **Security:** Logo AV scan; admin brand validation.
- **Error/edge:** Payment fails → no placement; expired hidden within one cron tick.
- **Acceptance:** Carousel shows only verified-active brands; profile viewable post-expiry.

### C. Start Selling
- **Purpose:** Onboard users into the two seller paths.
- **User roles:** Buyer → prospective Seller/Provider.
- **User journey:** Tap "Start Selling" → **(Legal acceptance required — see §6 W)** → choose **Sell Products** or **Offer Services** → routed to respective registration.
- **Functional requirements:** Path selector; role upgrade; deep-link; legal-acceptance gate before/during registration.
- **Data requirements:** `profiles.seller_type`, `legal_acceptances`.
- **Business rules:** A user may operate **one** seller entity in V1 (product OR service).
- **Security:** Require auth; prevent privilege escalation.
- **Error/edge:** Existing seller → redirect to dashboard; unaccepted legal docs → blocked with clear prompt.
- **Acceptance:** Both paths reachable; correct role assigned; legal gate enforced.

### D. Product Shop Registration
- **Purpose:** Register one product shop for admin approval + subscription.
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
  11. **Only after approval** → seller sees **subscription plans (with "FREE FOR 2 MONTHS")** → selects plan → **free-trial status provisioned**.
  12. Store becomes publicly active (after approval + trial/billing provisioning); billing begins **after** the 2-month trial ends.
- **Functional requirements:** Multi-step wizard; template gallery; image upload; category selection; geocoding/GPS; draft preview; submission; status tracking; **seller can later manage their payment details (Lipa Namba / other direct payment details) — see §6 N.**
- **Data requirements:** `shops` (incl. `template_id`, `status`, `subscription_id`, `payment_details_id`), `shop_categories`, `seller_payment_details`.
- **Business rules:** Exactly **one** shop per owner in V1; public only after approval AND provisioning (trial or paid); template chosen at registration.
- **Security:** Seller edits only own shop (RLS + server check); image AV; PII minimized; **status transitions are DB/server-enforced — seller cannot self-activate (see §6 D / §7 / Database Design).**
- **Error/edge:** Rejection with reason + resubmission; GPS denied → manual address; duplicate slug → auto-suffix.
- **Acceptance:** Wizard completes; store hidden until approved + provisioned; admin can reject with reason; seller cannot self-activate.

### E. Service Provider Registration
- **Purpose:** Register a service business for admin approval and local discovery.
- **User roles:** Service Provider, Admin.
- **User journey (agreed sequence):** Choose **Offer Services** → select service category → business info → descriptions → location + GPS → phone/alt phone/email/WhatsApp → working days + hours → photos/facilities/pricing → preview → **submit** → **admin approval first** → **after approval** choose subscription + **free-trial status provisioned** → profile publicly discoverable (billing after trial).
- **Functional requirements:** Category-adaptive forms; multi-contact; schedule editor; gallery; pricing; preview; status tracking; **seller payment details management** (§6 N).
- **Data requirements:** `service_providers` (distinct model): category, description, location, contacts, hours, photos, facilities, pricing, `status`, `subscription_id`, `payment_details_id`.
- **Business rules:** Distinct from product shops; public only after approval + provisioning (trial or paid); forms adapt to `service_category`.
- **Security:** RLS per owner; contact data server-protected; image AV; **status transitions DB/server-enforced.**
- **Error/edge:** Category-specific validation; hours overlap; missing WhatsApp → fallback phone.
- **Acceptance:** Profile discoverable via "Find Services Near You" only after approval + provisioned; seller cannot self-activate.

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
- **Functional requirements:** SSR/SSG public rendering; product grid; about/contact; social share. **Public views expose only allow-listed business fields** (no personal-profile data, no exact address/lat/lng (see Database Design §16).
- **Data requirements:** `shops`, `products`, `shop_categories` (via restricted public view).
- **Business rules:** Only `status=active` stores render publicly; unapproved/pending → 404/"coming soon".
- **Security:** Public read only via **restricted public views**; no personal-profile data exposed.
- **Error/edge:** Subscription expired → public view disabled with notice.
- **Acceptance:** Active store indexable; inactive returns appropriate state.

### H. Four Product Markets
- **Purpose:** Curated browse: Fashion, Electronics, Vehicle, HomeLiving.
- **User roles:** Buyer, Seller, Admin.
- **User journey:** Open market → filter by category → browse → drill into product (infinite-scroll lists — see §8).
- **Functional requirements:** Market landing pages; category trees; faceted filtering; search integration; cursor-based infinite scroll.
- **Data requirements:** `markets`, `products.market`, `product_categories`.
- **Business rules:** Products belong to a category mapped to exactly one market; cross-market search allowed globally.
- **Security:** Public read; seller write scoped to own products.
- **Error/edge:** Orphan category → "Uncategorized"; empty market → empty state (or fallback prompt).
- **Acceptance:** Each market lists only its category products; infinite scroll maintains position on back-navigation.

### I. Find Services Near You
- **Purpose:** Location-based discovery of service providers.
- **User roles:** Buyer, Service Provider.
- **User journey:** Select location → map/list of nearby providers → filter by category → view profile.
- **Functional requirements:** Geo-query (radius), category filter, distance sort, map + list; **coarse location only for discovery** (exact address/geo revealed on profile, not in list/SSR — see Database Design §16).
- **Data requirements:** `service_providers.location` (lat/lng), `service_categories` (restricted public view).
- **Business rules:** Only approved + provisioned providers discoverable; respects location preference (coarse).
- **Security:** Discovery exposes only coarse location; exact address/geo on profile per privacy rules.
- **Error/edge:** Location denied → city/country fallback; no results → suggestions.
- **Acceptance:** Nearby providers listed within radius; accurate distance; no exact address in list.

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
- **User journey:** Create Vybe post → others see it in feed → engage (like/share/save) → link to product/store.
- **Supported actions (V1):** **Create Post, Like, Share, Visit Store, View Product, Save Post.**
- **Functional requirements:** Post creation with media; Like; Share; Save (bookmark); post can link to a product or store; feed (discovery, infinite scroll — see §8); profile view.
- **Explicitly excluded from V1:** Comments and Follows (no follower graph).
- **Data requirements:** `vybe_posts`, `vybe_interactions` (type ∈ {like, share, save}).
- **Business rules:** Public posts only; linked commerce items must be active; moderation flags supported.
- **Security:** Report/block; RLS; abuse detection; no follower-based data leakage.
- **Error/edge:** Broken media → placeholder; deleted user → anonymize posts.
- **Acceptance:** Feed renders (fast first paint + infinite scroll); commerce links valid; Like/Share/Save work; no comments/follows UI.

### L. Flash Deals
- **Purpose:** Time-boxed promotional discounts.
- **User roles:** Seller (creates), Buyer (claims), Admin.
- **User journey:** Seller creates deal → appears in deals surface → buyer claims/purchases during window → expires.
- **Functional requirements:** Deal editor, scheduling, **inventory cap enforced atomically** (no over-claim — see Database Design §8), countdown UI, aggregation page.
- **Data requirements:** `flash_deals`.
- **Business rules:** Only for active products; end time enforced; cap respected (concurrent-safe claim).
- **Security:** Seller scoped to own products; prevent negative price.
- **Error/edge:** Deal ends mid-checkout → honor snapshot price or cancel (TBD — unresolved, see §12); cap reached → sold out.
- **Acceptance:** Active deals list; expired hidden; cap enforced under concurrency.

### M. Group Buy
- **Purpose:** Collective purchasing for discounted bulk, with **manual seller verification**, following the same direct-payment principle as all V1 buyer purchases.
- **User roles:** Seller (creator/verifier), Buyer (participant).
- **Corrected workflow:**
  1. Seller selects a product and sets **group pricing**.
  2. Buyers **join** the group buy (participant count = **number of people**, not units).
  3. Joining **does not constitute payment**.
  4. Buyers **follow the seller-provided payment instructions** (e.g., Lipa Namba, M-Pesa, bank transfer).
  5. Buyer submits **"I've Paid"**.
  6. Seller manually verifies receipt of payment.
  7. **No mandatory expiry timer.**
  8. **No automatic settlement, escrow, or refund** mechanisms.
- **Participant counting:** `current_people` = count of distinct buyers (unique `(group_buy_id, buyer_id)`), maintained atomically (not a hand-maintained counter).
- **Functional requirements:** Group buy creation (product, group price, target people), participant list, "I've Paid" submission, seller verification action, progress indicator (people joined / target).
- **Data requirements:** `group_buys` (product_id, seller_id, group_price, target_people, current_people, payment_instructions, status), `group_buy_participants` (buyer_id, joined_at, `paid`, `verified`, `verified_by`, `verified_at`).
- **Business rules:** Joining is not payment; payment verified manually by seller; fulfillment handled outside the platform; no auto-settlement/refund.
- **Security:** Participant privacy; only group creator can verify; RLS; **payment confirmation auditable.**
- **Error/edge:** Buyer marks paid but seller rejects → "disputed"/re-submit; no auto-refund.
- **Acceptance:** People-count logic correct (atomic); seller verification gates "verified" state; no expiry auto-close.

### N. Orders and Payments  ⚠️ (external buyer-to-seller payments — V1)
- **Purpose:** Checkout/order lifecycle with **direct buyer-to-seller payment** — ShopNekt does NOT process buyer payments.
- **User roles:** Buyer, Seller, Admin.
- **External payments (mandatory business rules):**
  - Buyers pay sellers **directly outside ShopNekt**. ShopNekt does **not** process buyer purchase payments in V1.
  - ShopNekt provides seller payment instructions; ShopNekt does **not** wallet-hold, escrow, or gate funds.
  - No ShopNekt wallet, no escrow, no holding of customer funds, no buyer purchase-payment gateway integration in V1.
  - No automatic assumption that an order is paid merely because the buyer says they paid.
  - Order **status** and **payment confirmation status** must remain separate.
  - Payment confirmation must be **auditable**.
- **Seller responsibilities (business profile / shop):**
  - Sellers can add their **payment numbers** (including Lipa Namba or other supported direct payment details).
  - Sellers can provide **payment instructions**.
  - Sellers can **manage and update** their own payment details.
  - Payment details must be **associated with the correct seller/store**.
  - Seller payment details are **business data** (public to buyers for checkout), distinct from personal-profile data.
- **Buyer workflow (agreed):**
  1. Buyer selects a product.
  2. Buyer places an order.
  3. ShopNekt **displays the seller's payment instructions and payment number**.
  4. Buyer pays the seller **directly outside ShopNekt**.
  5. Buyer can submit **payment confirmation/reference information**.
  6. Seller **manually verifies** receipt of payment.
  7. Seller updates the order's **payment confirmation status**.
  8. Seller proceeds with **fulfilment**.
- **Functional requirements:** Cart; order creation; checkout screen displays seller payment instructions/number; buyer submits payment confirmation; seller verifies + updates payment confirmation status; invoice/order audit; order state machine.
- **Data requirements:** `orders` (status), `order_items`, `seller_payment_details` (entity_type, entity_id, ...), audit log for payment confirmation.
- **Order status vs payment status (separate):**
  - Order status: `pending_payment | fulfilled | completed | cancelled` (+ shipment states).
  - Payment confirmation status: `unverified | buyer_submitted | verified_by_seller | rejected` (auditable), independent of order status.
- **Capacity/inventory:** atomic reservation of `products.stock` at order-creation time (no oversell).
- **Business rules:** Order created at checkout (payment not yet done); payment confirmation sets verified state; only `verified_by_seller` payment can proceed to fulfillment; orders are **not** marked "paid" merely by buyer-submitted confirmation.
- **Security:** Buyer can submit payment confirmation only for own orders; seller verification only for their own orders; audit trail; RLS; **no raw card data, no wallet, no funds held.**
- **Error/edge:** Buyer submits payment confirmation without payment → seller rejects; empty payment reference → handled; fulfillment blocked until verified.
- **Acceptance:** Checkout displays seller instructions/number; buyer confirmation submits to seller; seller verification flips payment status; order status/payment status separate; audit trail present; no ShopNekt payment capture.

### O. Messaging
- **Purpose:** Buyer↔seller/business communication.
- **User roles:** Buyer, Seller, Provider.
- **Functional requirements:** 1:1 conversations, history, read receipts, media (lazy-loaded), notifications.
- **Data requirements:** `conversations`, `messages` (per-participant read state (message_reads — see Database Design §10).
- **Business rules:** Participants only; spam controls.
- **Security:** Access scoped; RLS; rate limiting.
- **Error/edge:** Offline → queue; blocked → no delivery.
- **Acceptance:** Messages deliver (fast); history persists; scoped access; per-participant read.

### P. Notifications
- **Purpose:** Inform users of orders, messages, deals, approvals, trial expiry.
- **User roles:** All.
- **Functional requirements:** Notification center, preferences, channels (in-app, email, push TBD), batching; drives homepage unread indicators.
- **Data requirements:** `notifications`, `notification_preferences`.
- **Business rules:** Respect preferences; critical (payment/approval/trial-expiry) not suppressible. **Seller must be notified before trial expiry** (see §7.1).
- **Security:** No PII in push payloads; RLS.
- **Error/edge:** Delivery failure → retry; unsubscribe honored.
- **Acceptance:** Preferences honored; critical alerts (incl. trial expiry) always sent.

### Q. Preferred Shops
- **Purpose:** Bookmark favorite stores (entity added in Revision 2 — see §12).
- **User roles:** Buyer.
- **Functional requirements:** Toggle, list view, quick access.
- **Data requirements:** `preferred_shops` (buyer_id, shop_id, created_at) — **now defined in the database (see Database Design)**.
- **Business rules:** Buyer-only; duplicates ignored (unique `(buyer_id, shop_id)`).
- **Security:** RLS per buyer.
- **Error/edge:** Shop removed → entry hidden.
- **Acceptance:** List reflects favorites; backed by a proper entity.

### R. Seller Dashboard
- **Purpose:** Manage shop/products/orders/subscription/payments/payment details.
- **User roles:** Product Seller, Service Provider.
- **User journey:** Login → dashboard → manage listings, orders, subscription/trial, payment details, group-buy verification, basic stats, notifications.
- **Functional requirements:** Listing CRUD, order management (status separate from payment confirmation), **subscription status + free-trial visibility** (see §7.1), **seller payment-details management**, group-buy payment-verification queue, basic stats, profile edit.
- **Data requirements:** `shops`/`service_providers`, `products`, `orders`, `subscriptions` (trial fields), `seller_payment_details`, `group_buy_participants`.
- **Business rules:** Scoped to owner; public actions only after approved + provisioned; sellers are the only writers of their payment details.
- **Security:** RLS; server validation; no cross-seller data.
- **Error/edge:** Concurrent edits → optimistic UI.
- **Acceptance:** Full lifecycle manageable; trial status + payment details visible and editable.

### S. Admin Dashboard
- **Purpose:** Platform governance.
- **User roles:** Admin, Moderator.
- **Functional requirements:** Approval queues (seller approvals, content moderation, brand validation), user/store management, category management, analytics, audit viewer.
- **Data requirements:** All entities + `audit_logs`, `admin_roles`.
- **Business rules:** Role-based permissions; destructive actions require reason + log; **admin can set activation state only via server.**
- **Security:** Strict RLS/admin checks (server-side); all actions audited.
- **Error/edge:** Accidental reject → re-open; audit immutable.
- **Acceptance:** Queues functional (incl. minimal approval queue in Phase 2); audit complete; activation only via server.

### T. Search and Discovery
- **Purpose:** Global search across products, services, stores, brands.
- **User roles:** All.
- **Functional requirements:** Full-text search, filters, ranking, faceted results; infinite-scroll results (see §8).
- **Data requirements:** Search indexes over `products`, `service_providers`, `shops`, `brand_showcases` (public/active items only).
- **Business rules:** Only public/active items indexed; respects language; no private data indexed.
- **Security:** Rate limit; no private data indexed.
- **Error/edge:** No results → suggestions; abuse → CAPTCHA.
- **Acceptance:** Relevant results; fast (<500ms); no full-page loads for pagination.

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
  - **Public business information is stored and exposed separately**, in `shops` / `service_providers` (logo, cover, business name, business description, business location, business contacts, hours, pricing, payment details). Public pages read **only from allow-listed business fields via restricted public views**.
- **User journey:** Manage security, password, sessions, notification/location/language/appearance/privacy, delete account.
- **Functional requirements:** Profile edit, password change, session list/revoke, preference toggles, account deletion.
- **Data requirements:** `profiles` (private), `auth.sessions`, `notification_preferences`.
- **Business rules:** Personal data private; public pages show only explicit business info (allow-listed).
- **Security:** Re-auth for sensitive changes; RLS (self-only on `profiles`); server-side enforcement; no public read of private profiles.
- **Error/edge:** Active sessions after delete → revoked; account deletion cascade defined (see Database Design).
- **Acceptance:** Settings functional; **no personal account info leaks to public/SSR/public views.**

### W. Legal and Privacy Centre
- **Purpose:** Versioned legal documents + acceptance records (**gates before selling**).
- **User roles:** All (view), Admin (publish).
- **Functional requirements:** Document store, versioning, acceptance tracking, links from signup/checkout/**seller registration**.
- **Data requirements:** `legal_documents`, `legal_acceptances`.
- **Business rules:** Required docs must be accepted before selling (registration gate); immutable versions; new version → re-accept prompt.
- **Security:** Public read; tamper-evident.
- **Error/edge:** New version → re-accept prompt.
- **Acceptance:** Versioning + acceptance recorded; **enforced before seller registration.**

### X. PWA and Mobile Experience
- **Purpose:** Installable, offline-capable mobile web app (fast, continuous).
- **User roles:** All.
- **Functional requirements:** Manifest, service worker, offline shell, push (TBD), responsive, pull-to-refresh (see §8).
- **Business rules:** Core browse offline; transactions require online.
- **Security:** SW from trusted origin; no secret in client cache.
- **Error/edge:** Cache stale → background refresh.
- **Acceptance:** Installable; Lighthouse PWA pass; initial render < 2.5s LCP.

### Y. SEO and Internationalization
- **Purpose:** Public discoverability + localized public content.
- **User roles:** Beneficiaries.
- **Functional requirements:** SSR/SSG for public pages (allow-listed business views only), sitemaps, structured data, hreflang, localized slugs/metadata.
- **Business rules:** Only active public items indexed; hreflang for supported languages.
- **Security:** No private data in sitemap/metadata.
- **Error/edge:** Unpublished → noindex.
- **Acceptance:** Public pages indexable; hreflang correct.

---

## 7. Seller Subscription Plans (PROPOSED — pending owner confirmation)

Subscription is selected **only after admin approval** (and legal acceptance); the store/service profile goes public after approval + provisioning.

**All prices below are PROPOSED — PENDING FINAL OWNER CONFIRMATION.** They are owner-discussed prices, **not finalized pricing**.

| Tier | Product count | Monthly price (TZS) |
|---|---|---|
| Starter | Up to 15 products | **TZS 20,000** / month |
| Growth | Up to 30 products | TZS 30,000 / month |
| Business | 30–50 products | TZS 50,000 / month |
| Unlimited Plus | More than 50 products | TZS 60,000 / month |

**Boundary flag (owner confirmation required):** the "Up to 30" (≤30) tier and the "30–50" (≥30) tier **overlap at exactly 30 products**. Do **not** silently assign 30 to either tier — owner must confirm before this becomes enforceable.

**Visibility:** every plan card must display **"FREE FOR 2 MONTHS"** (see §7.1).

**Storage:** integer TZS whole units (see §9).

### 7.1 Two-Month Free Trial (owner-specified)
- **Trial length:** 2 months, applied to the seller's subscription.
- **Visibility:** subscription plans and their prices must be visible to sellers; each plan card clearly displays **"FREE FOR 2 MONTHS"**.
- **No fee deducted during the trial.** Billing begins **only after** the trial ends.
- **Trial tracking (mandatory):** trial status, start date, expiry date and billing status must all be tracked.
- **Seller notification:** sellers must be notified **before** their trial expires.
- **No unexpected/unauthorized deductions.**
- **Trial activation point (proposed — flag for owner confirmation):** when the seller's business has been **approved**, payment requirements are satisfied where applicable, and the store/service profile becomes **publicly active**.
- **Separation:** seller subscription billing is **separate** from buyer product purchases. Do **not** conflate seller subscription billing with external buyer-to-seller payments.
- **Unresolved:** the subscription payment collection method is **not** specified and remains an **unresolved decision** (not invented here).

## 8. Performance and Social Feed Experience

ShopNekt must feel responsive and continuously usable — like Instagram/Facebook — **not** like a traditional website that repeatedly reloads entire pages. Security, data correctness and accessibility are **not** sacrificed for perceived speed.

### 8.1 Initial Loading
- Render the essential interface quickly — prioritize **above-the-fold** content on first paint.
- Do **not** load the entire marketplace at startup.
- Use lightweight **skeleton placeholders** and loading states.

### 8.2 Infinite Scrolling
- Load additional content automatically as the user scrolls.
- Use **cursor-based pagination** (or equivalent reliable strategy).
- Fetch in **manageable batches**.
- **Prevent duplicate** posts/products (stable cursors / dedupe keys).
- **Preserve the user's position** when navigating back.
- Provide a **graceful fallback** if automatic loading fails.

### 8.3 Prefetching
- Preload the **next batch** before the user reaches the end of the current batch.
- Prefetch **likely next navigation destinations** where appropriate.
- Avoid excessive network requests.

### 8.4 Images and Media
- **Responsive image sizes** (`srcset`/`sizes`).
- **Lazy-load** content below the visible area.
- Optimize image **formats and compression**.
- Use **caching and CDN delivery**.
- Avoid downloading large images unnecessarily.

### 8.5 Pull-to-Refresh
- Support **pull-to-refresh on mobile** interfaces where appropriate.
- Refresh the latest feed content **without** a full-page reload.

### 8.6 Navigation
- Make movement between Home, Vybe, Market, Flash Deals and Group Buy **smooth**.
- Avoid **unnecessary full-page reloads**.
- Preserve appropriate navigation state.

### 8.7 Performance Engineering (budgets and guardrails)
- **Performance budgets** defined (e.g., LCP < 2.5s, INP < 200ms, CLS < 0.1, API p95 < 300ms).
- **Minimize JavaScript bundles**; **code-split / lazy-load** heavy modules (e.g., charts, maps, 360 AI).
- **Optimize database queries and indexes** (see Database Design §14).
- **Prevent N+1 queries** (batch includes, indexed lookups).
- **Monitor Core Web Vitals** in production.
- **Test on low-end Android devices and slower networks.**
- Guardrails: skeleton states without clipping criterion; reduced-motion support; no speed-vs-correctness tradeoffs.

## 9. Monetary Units (financial data)
- **Canonical unit:** **integer TZS (whole Tanzanian shillings).** The Tanzanian shilling has no fractional subunit in practical use; amounts are stored and displayed as whole shillings — **no "TZS cents"**.
- **Storage:** `bigint` whole TZS. Display formats the integer with thousands separators (e.g., `20000` → "TZS 20,000").
- **Mapping:** displayed price = stored integer exactly; **no division/multiplication, so no rounding errors**.
- **Validation:** server rejects non-integer or negative amounts; prices entered in TZS integers only.
- **Separation of bills:** seller subscription billing (TZS) is a **separate system** from buyer external payments and from brand-showcase placements (integer TZS).

## 10. Cross-Cutting Business Rules
1. **Approval + subscription gate:** no shop/service public until `approved` AND provisioning (trial or paid).
2. One seller entity per user in V1 (product OR service).
3. Distinct data models for product shops vs service providers.
4. Brand pricing fixed (owner-confirmed): TZS 5,000/day, 20,000/week, 50,000/month.
5. Seller subscription pricing as §7 (**all PROPOSED**; boundary at 30 unresolved).
6. **Two-month free trial** — no fee during trial; tracked; notified before expiry (§7.1).
7. **Profile privacy:** personal profiles private; public business info separate (restricted public views).
8. **External buyer-to-seller payments only; no wallet/escrow/gateway for buyer purchases.**
9. **No fabricated translations.**
10. **Privileged keys never in browser.**
11. **All admin/seller actions audited** (incl. payment confirmations).
12. **Vybe V1:** no comments, no follows.
13. **Group Buy:** direct payment, manual seller verification; no expiry/escrow/refund automation; people count.
14. **Fast loading & social feed** (§8); never sacrifice security/correctness/accessibility for speed.

## 11. Outstanding Questions
Functional owner items remain open — payments collection for subscriptions (unresolved), 30-product boundary, trial activation point, final 6-language list, auth methods, admin MFA, search engine, group-buy fulfillment, custom domain, analytics, save-post semantics, flash-deal price-honor, and legal-gate scope (see §12 and `SHOPNEKT_DECISION_LOG.md`).

## 12. Owner Clarifications (Revision 2)
These corrections were applied in this revision and are now the authoritative state:
- **Seller subscription pricing** (Starter TZS 20,000/mo <=15; Growth TZS 30,000/mo <=30; Business TZS 50,000/mo 30-50; Unlimited Plus TZS 60,000/mo >50) — all labeled **PROPOSED — PENDING FINAL OWNER CONFIRMATION**; nothing finalized.
- **Two-month free trial** for seller subscriptions (§7.1); trial activation point flagged for owner confirmation.
- **External buyer-to-seller payments** (§6 N): ShopNekt does NOT process buyer purchases in V1; seller provides payment numbers/instructions; seller manages them; payment confirmation auditable; order status/payment status separate.
- **Fast loading & social feed UX** (§8) added.
- **Claude audit corrections** applied (DB-enforced activation, CHECK constraints, preferred_shops, atomic inventory/flash-deal/group-buy, restricted public views, legal gates, RLS regression tests — see Database Design and Execution Plan).
- **Do NOT silently change pricing or trial behavior**; these are proposals pending owner confirmation.

*End of PRD (Revision 2).*
