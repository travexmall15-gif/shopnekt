# ShopNekt V1 — Product Requirements Document (PRD)

| Field | Value |
|---|---|
| Product | ShopNekt (social-commerce + services marketplace) |
| Owner | QNEX360 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT — pending project owner approval** |
| Version | 1.0 |
| Companion docs | `SHOPNEKT_TAD.md`, `SHOPNEKT_DATABASE_DESIGN.md`, `SHOPNEKT_DESIGN_SYSTEM.md`, `SHOPNEKT_EXECUTION_PLAN.md`, `SHOPNEKT_DECISION_LOG.md` |

> **Scope rule for V1:** This document describes only functionality confirmed with the project owner. Ambiguous or unconfirmed items are listed in `SHOPNEKT_DECISION_LOG.md` and are **not** silently resolved.

---

## 1. Product Vision

ShopNekt is an integrated social-commerce and business marketplace that connects **buyers, product sellers, service providers, and brands**. It unifies e-commerce storefronts, service discovery, social commerce, group purchasing, promotional deals, business communication, and AI-assisted marketplace help, built under QNEX360.

## 2. Goals (V1)

- Launch a trusted, mobile-first marketplace for Tanzania with TZS pricing.
- Support two distinct seller types with **distinct data models**: Product Shops and Service Providers.
- Provide a branded, multi-language, PWA experience.
- Embed "360 AI" assistance and a social layer ("Vybe").
- Enforce admin approval + paid subscription before any seller goes public.
- Establish a secure, auditable, RLS-protected Supabase backend.

## 3. Non-Goals (V1 — explicitly excluded)

- Multiple shops per single seller (architecture must allow it later; V1 enforces one).
- Native iOS/Android apps (PWA only in V1).
- Real-time logistics/shipping carrier integration (basic location + contact only).
- Live video commerce, auctions, escrow-based payments (unless confirmed).
- Cryptocurrency payments.
- Marketplace-wide RFQ/tender platform.
- Advanced BI/analytics dashboards beyond admin essentials.

## 4. Target Users & Personas

| Persona | Description | Primary need |
|---|---|---|
| Buyer | Consumer browsing/shopping | Discover products, services, deals; communicate with sellers |
| Product Seller | Owns one shop | List products, manage store, receive orders |
| Service Provider | Offers a service | Publish service profile, get discovered locally |
| Brand | Pays for showcase placement | Promote brand via carousel |
| Admin / Moderator | QNEX360 staff | Approve sellers, manage categories, moderate content |
| (Future) Linked Brand | Brand with a ShopNekt store | Cross-link brand + store |

## 5. Platform-Wide Requirements

- **Mobile-first PWA**, responsive down to ~320px width.
- **Authentication** via Supabase Auth (email/password + (TBD) phone/OTP — see Decision Log).
- **Payments** primarily in **TZS**; multi-currency deferred.
- **Approval gating:** no seller store/service is public until admin approval **and** verified payment.
- **Security:** all data access via Supabase Row Level Security; privileged keys server-only.
- **Localization:** 6 proposed interface languages (final list TBC).
- **Content ownership:** original seller content preserved; translations only shown when they exist.

---

## 6. Core Product Modules (A–Y)

Each module below follows the standard feature template: **Purpose · User roles · User journey · Functional requirements · Data requirements · Business rules · Security requirements · Error/edge cases · Acceptance criteria.**

### A. Homepage and Navigation
- **Purpose:** Entry point that surfaces markets, deals, brand carousel, discovery, and personalized content.
- **User roles:** All (guest, buyer, seller, provider, admin).
- **User journey:** Land on splash → homepage with brand carousel, market shortcuts, flash deals, group buys, "Find Services Near You", search, language switcher.
- **Functional requirements:** Configurable sections; server-rendered public content for SEO; personalized widgets for logged-in users; persistent nav (bottom nav on mobile, sidebar/top on desktop).
- **Data requirements:** Brand showcase placements, featured products/services, market metadata, user preference (language, location).
- **Business rules:** Only *active, paid* brand placements appear in carousel; deals shown only if within active window.
- **Security:** Public data only; no personal data leaked in SSR HTML.
- **Error/edge:** Empty states when no active brands/deals; geo-unavailable fallback to country-level.
- **Acceptance:** Homepage loads < 2.5s LCP on mid-range mobile; all nav targets reachable; language switch persists.

### B. Brand Showcase
- **Purpose:** Paid promotional brand placement in a moving carousel.
- **User roles:** Brand (advertiser), Admin (approves/validates), Buyer (viewer).
- **User journey:** Brand registers → fills profile → selects plan (TZS 5,000/day, 20,000/week, 50,000/month) → pays → placement goes live → expires → removed from active carousel but profile retained.
- **Functional requirements:** Brand registration (name, logo, description, industry, location, contacts, optional social links/website/store link); plan selection; payment verification; active carousel with auto-scroll + manual swipe; expiry automation.
- **Data requirements:** `brand_showcases`, `brand_showcase_placements` (with start/end timestamps, plan, payment_ref).
- **Business rules:** Pricing fixed as above; placement active only after payment verification; expired placements hidden but brand profile preserved; one brand may hold multiple sequential placements.
- **Security:** Logo/image scanning (malware) before publish; admin validation of brand identity.
- **Error/edge:** Payment fails → no placement; partial period proration (TBD); logo upload failure retries.
- **Acceptance:** Carousel shows only verified-active brands; expired hidden within 1 cron tick; brand profile viewable post-expiry.

### C. Start Selling
- **Purpose:** Onboard users into the two seller paths.
- **User roles:** Buyer → prospective Seller/Provider.
- **User journey:** Tap "Start Selling" → choose **Sell Products** or **Offer Services** → routed to respective registration.
- **Functional requirements:** Path selector; role upgrade from buyer; deep-link to Product Shop or Service Provider registration.
- **Data requirements:** `profiles.seller_type` (none|product|service).
- **Business rules:** A user may operate **one** seller entity in V1 (product OR service, not both simultaneously — TBD if both allowed; see Decision Log).
- **Security:** Prevent privilege escalation; require auth.
- **Error/edge:** User already a seller → redirect to dashboard; network loss mid-flow → resume via saved draft.
- **Acceptance:** Both paths reachable; correct role assigned; existing sellers not duplicated.

### D. Product Shop Registration
- **Purpose:** Register a single product shop for admin approval.
- **User roles:** Product Seller, Admin.
- **User journey:** Choose Sell Products → business + shop info → pick 1 of ~20 store templates → upload logo/cover → add categories → enter physical location + GPS → contacts → preview → submit → admin review (approve/reject) → on approval, show subscription plans → select plan + pay → verify payment → public store active.
- **Functional requirements:** Multi-step wizard with validation; template gallery; image upload to Supabase Storage; category selection from taxonomy; geocoding/GPS capture; draft preview; submission; status tracking.
- **Data requirements:** `shops` (name, slug, description, logo, cover, categories, location lat/lng, address, contacts, template_id, status, subscription_id), `shop_categories` join.
- **Business rules:** Exactly **one** shop per owner in V1; store goes public ONLY after `status=approved` AND `subscription_payment_verified=true`; template chosen at registration.
- **Security:** Seller can edit only own shop (RLS); image AV checks; PII minimized.
- **Error/edge:** Rejection with reason; resubmission allowed; GPS denied → manual address entry; duplicate slug → auto-suffix.
- **Acceptance:** Wizard completes end-to-end; store hidden until approved+paid; admin can reject with reason.

### E. Service Provider Registration
- **Purpose:** Register a service business for admin approval and local discovery.
- **User roles:** Service Provider, Admin.
- **User journey:** Choose Offer Services → select service category → business info → descriptions → location + GPS → phone/alt phone/email/WhatsApp → working days + hours → photos/facilities/pricing → preview → submit → admin approval → subscription + payment → profile publicly discoverable.
- **Functional requirements:** Category-adaptive forms (barbershop vs hotel vs restaurant differ); multi-contact; schedule editor; gallery; pricing fields; preview; submission; status tracking.
- **Data requirements:** `service_providers` (distinct from `shops`): category, description, location, contacts{phone,alt_phone,email,whatsapp}, hours, photos, facilities, pricing, status, subscription_id.
- **Business rules:** Distinct data model from product shops; public only after approval + verified payment; forms adapt to `service_category`.
- **Security:** RLS per owner; contact data server-protected; image AV.
- **Error/edge:** Category-specific validation failures; hours overlap; missing WhatsApp (optional) → fallback to phone.
- **Acceptance:** Provider profile discoverable via "Find Services Near You" only after approval+paid; category-specific fields render.

### F. Store Templates (≈20)
- **Purpose:** Give sellers a fast, on-brand storefront starting point.
- **User roles:** Seller (chooses), Admin (publishes/curates).
- **User journey:** Browse template gallery → preview → select at registration → applied to public store layout.
- **Functional requirements:** ~20 curated templates; live preview; layout tokens from Design System; category suitability tags.
- **Data requirements:** `store_templates` (id, name, category_tags, theme_ref, layout_config JSON).
- **Business rules:** Template is a visual/layout preset; does not change data model; seller may (future) switch template (V1: fixed at registration — TBD).
- **Security:** Templates are static assets; no executable injection.
- **Error/edge:** Missing template → default; corrupt config → fallback default.
- **Acceptance:** All ~20 templates render a valid preview; selection persists.

### G. Public WebStores
- **Purpose:** SEO-friendly, publicly browsable storefronts for approved sellers.
- **User roles:** Guest/Buyer (view), Seller (manage), Admin.
- **User journey:** Discover store via search/market → view products, about, contact, share.
- **Functional requirements:** SSR/public rendering of active stores; product grid; about/contact; social share; sub-routing per shop.
- **Data requirements:** `shops`, `products`, `shop_categories`.
- **Business rules:** Only `status=active` stores render publicly; unapproved/pending show "coming soon" or 404.
- **Security:** Public read only; no admin/seller internals exposed; RLS enforces.
- **Error/edge:** Store paused/expired subscription → public view disabled with notice.
- **Acceptance:** Active store indexable; inactive returns appropriate state.

### H. Four Product Markets
- **Purpose:** Curated browse contexts: Fashion, Electronics, Vehicle, HomeLiving.
- **User roles:** Buyer, Seller (lists into market via category), Admin.
- **User journey:** Open a market → filter by category → browse products → drill into product.
- **Functional requirements:** Market landing pages; category trees per market; faceted filtering; search integration.
- **Data requirements:** `markets` (enum: fashion/electronics/vehicle/homeliving), `products.market`, `product_categories`.
- **Business rules:** Products must belong to a category mapped to exactly one market; cross-market search allowed from global search.
- **Security:** Public read; seller write scoped to own products.
- **Error/edge:** Orphan category → routed to "Uncategorized" (TBD); empty market → empty state.
- **Acceptance:** Each market lists only its category products; filters work.

### I. Find Services Near You
- **Purpose:** Location-based discovery of service providers.
- **User roles:** Buyer, Service Provider.
- **User journey:** Grant/select location → map/list of nearby providers → filter by category → view profile.
- **Functional requirements:** Geo-query (PostGIS or lat/lng + radius), category filter, distance sort, map + list views.
- **Data requirements:** `service_providers.location` (lat/lng), `service_categories`.
- **Business rules:** Only approved+paid providers discoverable; respects location preference.
- **Security:** Coarse location only for discovery; exact address revealed on profile per privacy rules.
- **Error/edge:** Location denied → city/country fallback; no results → suggestions.
- **Acceptance:** Nearby providers listed within radius; accurate distance.

### J. 360 AI
- **Purpose:** AI-powered marketplace assistance (search help, recommendations, content drafting, support).
- **User roles:** All.
- **User journey:** Ask 360 AI → receives guidance, product/service suggestions, or draft content (with human review before publish).
- **Functional requirements:** Conversational assistant; search augmentation; listing copy suggestions; FAQ/support; guardrails.
- **Data requirements:** Conversation logs (with consent), prompt/response store, reference to catalog (read-only).
- **Business rules:** AI **drafts only**; seller-published content requires human confirmation; no auto-posting; citations to real listings only.
- **Security:** No PII training leakage; responses filtered; rate-limited; audit logged.
- **Error/edge:** Model outage → graceful fallback; hallucinated/uncertain → "I'm not sure" not fabricated listings.
- **Acceptance:** Assistive only; never publishes unconfirmed content; logs auditable.

### K. Vybe
- **Purpose:** Social commerce layer (feeds, follows, shares, community).
- **User roles:** Buyer, Seller, Provider.
- **User journey:** Post Vybe → follows see it → engage (like/comment/share) → link to product/service/store.
- **Functional requirements:** Feed (following + discovery), profiles, posts with media, interactions, moderation.
- **Data requirements:** `vybe_posts`, `vybe_interactions`, `follows`.
- **Business rules:** Public posts only; linked commerce items must be active; moderation flags supported.
- **Security:** Report/block; RLS; abuse detection hooks.
- **Error/edge:** Broken media → placeholder; deleted user → anonymize posts.
- **Acceptance:** Feed renders; commerce links valid; moderation works.

### L. Flash Deals
- **Purpose:** Time-boxed promotional discounts.
- **User roles:** Seller (creates), Buyer (claims), Admin.
- **User journey:** Seller creates deal (discount, window) → appears in deals surface → buyer claims/purchases during window → expires.
- **Functional requirements:** Deal editor, scheduling, inventory cap, countdown UI, deal aggregation page.
- **Data requirements:** `flash_deals` (product_id, discount, start, end, cap).
- **Business rules:** Only for active products; end time enforced; cap respected.
- **Security:** Seller scoped to own products; prevent negative price.
- **Error/edge:** Deal ends mid-cart → honor price until checkout close (TBD); cap reached → sold out.
- **Acceptance:** Active deals list; expired hidden; cap enforced.

### M. Group Buy
- **Purpose:** Collective purchasing for discounted bulk.
- **User roles:** Buyer (initiator/participant), Seller.
- **User journey:** Create/join group buy → target quantity/price tiers → participants join → threshold met → order fulfilled at discount.
- **Functional requirements:** Group buy creation, participant management, progress UI, tier pricing, settlement.
- **Data requirements:** `group_buys`, `group_buy_participants`.
- **Business rules:** Discount tiers by participant count; order only triggers at threshold; expiry if unmet.
- **Security:** Participant privacy; payment handled via orders.
- **Error/edge:** Threshold unmet by deadline → refund/cancel; partial joins.
- **Acceptance:** Threshold logic correct; notifications on state change.

### N. Orders and Payments
- **Purpose:** Checkout, order lifecycle, payment verification.
- **User roles:** Buyer, Seller, Admin.
- **User journey:** Add to cart → checkout → pay (TZS) → payment verified → order created → seller fulfills → status updates → completion.
- **Functional requirements:** Cart, checkout, payment integration (provider TBD), order state machine, invoices, refunds/cancellations.
- **Data requirements:** `orders`, `order_items`, `payments`, `subscriptions`.
- **Business rules:** Order confirmed only after payment verification; status transitions enforced; refunds per policy.
- **Security:** PCI-conscious (use provider tokens; no raw card data stored); RLS; idempotent payments.
- **Error/edge:** Webhook retry/idempotency; failed payment → no order; partial fulfillment.
- **Acceptance:** Payment→order atomic; statuses correct; audit trail.

### O. Messaging
- **Purpose:** Buyer↔seller/business communication.
- **User roles:** Buyer, Seller, Provider.
- **User journey:** Open conversation from store/listing → exchange messages → optionally share listing → resolve.
- **Functional requirements:** 1:1 conversations, message history, read receipts, media, notifications.
- **Data requirements:** `conversations`, `messages`.
- **Business rules:** Participants only; no admin snooping without cause; spam controls.
- **Security:** E2E not required but access scoped; RLS; rate limiting.
- **Error/edge:** Offline → queue; blocked user → no delivery.
- **Acceptance:** Messages deliver; history persists; scoped access.

### P. Notifications
- **Purpose:** Inform users of orders, messages, deals, approvals.
- **User roles:** All.
- **User journey:** Event occurs → notification created → delivered (in-app + (TBD) push/email) → user reads.
- **Functional requirements:** Notification center, preferences, channels (in-app, email, push), batching.
- **Data requirements:** `notifications`, `notification_preferences`.
- **Business rules:** Respect preferences; critical (payment/approval) not suppressible.
- **Security:** No PII in push payloads; RLS.
- **Error/edge:** Delivery failure → retry; unsubscribe honored.
- **Acceptance:** Preferences honored; critical alerts always sent.

### Q. Preferred Shops
- **Purpose:** Let buyers bookmark favorite stores.
- **User roles:** Buyer.
- **User journey:** Visit store → "Add to Preferred" → appears in favorites list.
- **Functional requirements:** Toggle, list view, quick access.
- **Data requirements:** `preferred_shops` (buyer_id, shop_id).
- **Business rules:** Buyer-only; duplicates ignored.
- **Security:** RLS per buyer.
- **Error/edge:** Shop removed → entry hidden.
- **Acceptance:** List reflects current favorites.

### R. Seller Dashboard
- **Purpose:** Manage shop/products/orders/subscriptions.
- **User roles:** Product Seller, Service Provider.
- **User journey:** Login → dashboard → manage listings, view orders, track subscription, analytics (basic), messages.
- **Functional requirements:** Listing CRUD, order management, subscription status, basic stats, profile edit.
- **Data requirements:** `shops`/`service_providers`, `products`, `orders`, `subscriptions`.
- **Business rules:** Scoped to owner; read-only until approved+paid for public actions.
- **Security:** RLS; no cross-seller data; server validation.
- **Error/edge:** Concurrent edits → last-write with optimistic UI.
- **Acceptance:** Full seller lifecycle manageable.

### S. Admin Dashboard
- **Purpose:** Platform governance.
- **User roles:** Admin, Moderator.
- **User journey:** Review queues (seller approvals, content moderation, brand validation) → act → audit.
- **Functional requirements:** Approval queues, user/store management, category management, brand showcase oversight, analytics, audit log viewer.
- **Data requirements:** All entities + `audit_logs`, `admin_roles`.
- **Business rules:** Role-based permissions; destructive actions require reason + log.
- **Security:** Strict RLS/admin checks; MFA for admins (TBD); all actions audited.
- **Error/edge:** Accidental reject → re-open; audit immutable.
- **Acceptance:** Queues functional; audit complete.

### T. Search and Discovery
- **Purpose:** Global search across products, services, stores, brands.
- **User roles:** All.
- **User journey:** Type query → results across markets/services → filters → refine.
- **Functional requirements:** Full-text search, filters, ranking, typo tolerance, faceting.
- **Data requirements:** Search indexes over `products`, `service_providers`, `shops`, `brand_showcases`.
- **Business rules:** Only public/active items indexed; respects language.
- **Security:** No private data indexed; rate limit.
- **Error/edge:** No results → suggestions; abuse → CAPTCHA.
- **Acceptance:** Relevant results; fast (<500ms).

### U. Language System
- **Purpose:** Six selectable interface languages with RTL for Arabic.
- **User roles:** All.
- **User journey:** Select language (pre/post login) → UI + notifications + forms translate → preference saved.
- **Functional requirements:** i18n framework, language switcher, RTL layout for Arabic, per-locale translations, fallback to default.
- **Data requirements:** `languages`, `translations` (entity/field/locale/value), `profiles.language`.
- **Business rules:** 6 proposed languages (final TBC); translate UI/nav/notifications/forms; **never fabricate** seller content translations; show original when no translation.
- **Security:** Locale injection-safe; no executable in translations.
- **Error/edge:** Missing translation → fallback; RTL flip only for Arabic.
- **Acceptance:** All 6 (pending confirmation) switch correctly; Arabic RTL; no fabricated content.

### V. User Profile and Settings
- **Purpose:** Personal account management (private).
- **User roles:** Buyer (primary), Seller/Provider (extends).
- **User journey:** Manage security, password, sessions, notification/location/language/appearance/privacy, delete account.
- **Functional requirements:** Profile edit, password change, session list/revoke, preference toggles, account deletion (with confirmation + data handling per policy).
- **Data requirements:** `profiles`, `auth.sessions` (Supabase), `notification_preferences`.
- **Business rules:** Personal data private; public pages show only explicit business info; deletion triggers data-retention policy.
- **Security:** Re-auth for sensitive changes; RLS; MFA (TBD).
- **Error/edge:** Active sessions after delete → revoked; recovery window (TBD).
- **Acceptance:** All settings functional; privacy enforced.

### W. Legal and Privacy Centre
- **Purpose:** Host versioned legal documents + acceptance records.
- **User roles:** All (view), Admin (publish versions).
- **User journey:** View document → accept (where required) → acceptance recorded.
- **Functional requirements:** Document store, versioning, acceptance tracking, links from signup/checkout.
- **Data requirements:** `legal_documents` (versioned), `legal_acceptances`.
- **Business rules:** Required docs accepted before selling; immutable versions.
- **Security:** Public read; tamper-evident versions.
- **Error/edge:** New version → re-accept prompt.
- **Acceptance:** Versioning + acceptance recorded; linked at gates.

### X. PWA and Mobile Experience
- **Purpose:** Installable, offline-capable mobile web app.
- **User roles:** All.
- **User journey:** Visit → install prompt → use online/offline (cached shells) → receive push.
- **Functional requirements:** Manifest, service worker, offline shell, push (TBD), responsive design.
- **Data requirements:** Manifest config, cached routes.
- **Business rules:** Core browse works offline; transactions require online.
- **Security:** SW from trusted origin; no secret in client cache.
- **Error/edge:** Cache stale → background refresh.
- **Acceptance:** Installable; Lighthouse PWA pass.

### Y. SEO and Internationalization
- **Purpose:** Public discoverability + localized public content.
- **User roles:** All (beneficiaries), Admin/Seller (content).
- **User journey:** Search engine indexes public stores/products/services; localized metadata per language.
- **Functional requirements:** SSR/SSG for public pages, sitemaps, structured data, hreflang, localized slugs/metadata.
- **Data requirements:** Public entity metadata, `translations` for SEO fields.
- **Business rules:** Only active public items indexed; hreflang for supported languages.
- **Security:** No private data in sitemap/metadata.
- **Error/edge:** Unpublished → noindex.
- **Acceptance:** Public pages indexable; hreflang correct.

---

## 7. Cross-Cutting Business Rules

1. **Approval + Payment gate:** No shop/service is public until `approved` AND payment verified.
2. **One seller entity per user in V1** (product OR service).
3. **Distinct data models** for product shops vs service providers.
4. **Brand pricing** fixed: TZS 5,000/day, 20,000/week, 50,000/month.
5. **No fabricated translations**; original preserved.
6. **Privileged keys never in browser.**
7. **All admin/seller actions audited.**

## 8. Outstanding Questions (summary — full list in Decision Log)

- Final 6-language list confirmation (incl. Hausa).
- Payment provider(s) for TZS (e.g., Flutterwave/M-Pesa options).
- Whether a user can be BOTH product seller and service provider.
- Auth methods (email only vs + phone OTP).
- Subscription plans/pricing for sellers (not yet specified).
- Multi-currency timeline.
- Admin MFA requirement.

*End of PRD.*
