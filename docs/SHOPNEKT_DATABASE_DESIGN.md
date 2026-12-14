# ShopNekt V1 — Database Design

| Field | Value |
|---|---|
| Product | ShopNekt V1 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT (Revision 2) — pending owner approval** |
| Version | 2.0 |
| Engine | Supabase PostgreSQL 17 |
| Companion docs | `SHOPNEKT_PRD.md`, `SHOPNEKT_TAD.md` |

> All tables live in schema `public` (Supabase default). **RLS is enabled on every table.**
> All `status`/`role`/`type` columns have **CHECK constraints**.
> **Monetary unit (authoritative):** the Tanzanian shilling has no fractional subunit; all amounts are stored as **integer TZS whole units** (`bigint`) — never fractional "cents". Display renders the integer with thousands separators (e.g., `20000` → "TZS 20,000") — **no division/multiplication, so no rounding errors**.
> Timestamps are `timestamptz` (UTC). Soft-delete via `deleted_at` where reversible. `updated_at` maintained by trigger on all editable tables.

---

## 1. Monetary Units (financial data)
- **Canonical unit:** integer **TZS whole shillings** (`bigint`).
- **No fractional subunit;** do **not** store or divide cents.
- **Mapping:** displayed price = stored integer exactly.
- **Validation:** server rejects non-integer/negative amounts; prices entered as integer TZS only.
- **Separation of bills:** **seller subscription billing** (integer TZS), **brand-showcase placements** (integer TZS), and **buyer external payments** are separate systems and separate tables.

---

## 2. Entity Overview (Revision 2)

| Group | Tables |
|---|---|
| Identity (private) | `profiles`, `admin_roles` |
| Business profile (public — restricted views) | `shops`, `shop_categories`, `service_providers`, `service_categories`, `service_offerings`* |
| Selling/products | `products`, `store_templates` |
| Seller payment details (direct buyer-to-seller) | `seller_payment_details` |
| Commerce | `carts`, `cart_items`, `orders`, `order_items`, `payments`, `subscriptions` |
| Promotion | `brand_showcases`, `brand_showcase_placements`, `flash_deals`, `group_buys`, `group_buy_participants` |
| Social | `vybe_posts`, `vybe_interactions` (like/share/save) |
| Comm | `conversations`, `messages`, `message_reads`, `notifications`, `notification_preferences` |
| Discovery | `markets`, `languages`, `translations` |
| Preferred | `preferred_shops` |
| Governance | `legal_documents`, `legal_acceptances`, `audit_logs`, `moderation_flags` |

*`service_offerings` is optional granular pricing for service providers (see Open Questions); listed so the data model does not need a rewrite to add it.

---

## 3. Identity & Access (PRIVATE)

### `profiles` — personal account data (PRIVATE)
```
id uuid PK → auth.users.id
display_name text
avatar_url text
email text                        -- private
phone text                         -- private (optional)
language text default 'en'         -- ISO code from languages
location_preference jsonb         -- {country, region, city, lat, lng} -- private preference
role text default 'buyer'           -- buyer | seller_product | seller_service | admin | moderator (CHECK)
seller_type text default 'none'     -- none | product | service (CHECK)
created_at timestamptz
updated_at timestamptz
deleted_at timestamptz null
```
- **CHECK:** `role IN ('buyer','seller_product','seller_service','admin','moderator')`; `seller_type IN ('none','product','service')`.
- **RLS:** **select self only**; update self only. Personal data is **never** returned to other users or public/SSR/public-view queries. Public pages read restricted business views only.
- **One seller entity per user (V1):** partial unique index on `shops.owner_id` and on `service_providers.owner_id` (`WHERE deleted_at IS NULL AND status <> 'rejected'`) — a user cannot hold more than one active shop or one active service provider.
- **Account deletion cascade (see §17):** on profile deletion, soft-delete dependent shops/providers, anonymize vybe posts, and revoke access; orders are retained for invoicing/audit.

### `admin_roles`
```
id uuid PK
user_id uuid → auth.users.id
role text                          -- admin | moderator (CHECK)
scopes text[]                     -- seller:approve, content:moderate, brand:validate, category:manage, user:manage, audit:view
granted_by uuid
created_at timestamptz
```
- **RLS:** no client access; server-only (security definer).

---

## 4. Business Profiles (PUBLIC — separate from personal profiles)

### `shops` — Product Shop (public business data)
```
id uuid PK
owner_id uuid → profiles.id
name text
slug text UNIQUE                   -- unique; deleted/rejected shops keep slug (document)
description text
logo_url text
cover_url text
template_id uuid → store_templates.id
status text CHECK (status IN ('draft','pending','approved','rejected','active','suspended'))
rejection_reason text
subscription_id uuid → subscriptions.id
payment_details_id uuid → seller_payment_details.id
address text                       -- exact (PRIVATE for discovery)
address_city text                  -- coarse, for display
lat double precision
lng double precision
phone text, email text, whatsapp text
created_at timestamptz
updated_at timestamptz
deleted_at timestamptz null
```
- **RLS:** public read via **restricted public view** (see §16); **write** limited to owner for metadata; **privileged columns (`status`, `subscription_id`, `payment_details_id`) are revoked from authenticated role** — only server/security-definer may set them.
- **One-shop rule (V1):** partial unique index `WHERE status <> 'rejected' AND deleted_at IS NULL`.
- **Server enforcement:** `status` becomes `'active'` **only after** admin approval AND provisioning (trial/active subscription) — DB-enforced via column revokation + trigger guard.

### `service_providers` — Service Provider (public business data)
```
id uuid PK
owner_id uuid → profiles.id
category_id uuid → service_categories.id
business_name text
slug text UNIQUE
description text
lat double precision
lng double precision
address text                      -- exact (PRIVATE for discovery)
address_city text                 -- coarse, for display
phone text, alt_phone text, email text, whatsapp text
working_days text[]
open_time time, close_time time
photos text[]
facilities text[]
pricing_notes text
status text CHECK (status IN ('draft','pending','approved','rejected','active','suspended'))
subscription_id uuid → subscriptions.id
payment_details_id uuid → seller_payment_details.id
created_at timestamptz
updated_at timestamptz
deleted_at timestamptz null
```
- **RLS:** public read via **restricted public view**; write only owner for metadata; privileged columns server-only.
- **Geo discovery:** `earthdistance` over `lat/lng`; GiST index; **public list shows coarse location only** (see §16).

### `seller_payment_details` (NEW — direct buyer-to-seller payments)
```
id uuid PK
entity_type text CHECK (entity_type IN ('shop','service_provider'))
entity_id uuid                     -- shops.id or service_providers.id
method text CHECK (method IN ('lipa_namba','mtn_momo','tigo_pesa','bank_transfer','other'))
payment_number text                -- e.g. Lipa Namba phone
payment_instructions text          -- seller-provided instructions
updated_by uuid → profiles.id      -- owner only
created_at timestamptz
updated_at timestamptz
```
- **RLS:** seller (owner) can **insert/update** own details; **buyers read via a restricted checkout view** (`checkout_payment_details`) — not via a public listing view. Never expose personal-profile data.
- **Business rule:** payment details are associated with the correct seller/store; seller is the only writer.

### `shop_categories` / `product_categories` / `service_categories` / `service_offerings` / `store_templates`
```
shop_categories(id uuid PK, name text, market text CHECK (market IN ('fashion','electronics','vehicle','homeliving') OR market IS NULL), parent_id uuid null)
product_categories(shop_id uuid→shops.id, category_id uuid→shop_categories.id, PRIMARY KEY (shop_id, category_id))
service_categories(id uuid PK, name text, parent_id uuid null)
service_offerings(id uuid PK, provider_id uuid→service_providers.id, title text, price bigint CHECK (price >= 0), duration_minutes int CHECK (duration_minutes > 0)) -- optional
store_templates(id uuid PK, name text, category_tags text[], theme_ref text, layout_config jsonb)
```

---

## 5. Products & Selling

### `products`
```
id uuid PK
shop_id uuid → shops.id
category_id uuid → shop_categories.id
market text CHECK (market IN ('fashion','electronics','vehicle','homeliving'))  -- denormalized for query speed
title text
description text
price bigint CHECK (price >= 0)                       -- integer TZS
currency text default 'TZS'
stock int CHECK (stock >= 0)                           -- atomic reservation required (see §5)
status text CHECK (status IN ('active','inactive','sold_out'))
images text[]
search_tsv tsvector               -- maintained by trigger
created_at timestamptz
updated_at timestamptz
deleted_at timestamptz null
```
- **RLS:** public read where `shop.status='active'` AND `products.status='active'` (via restricted view); write only shop owner.
- **Atomic inventory (mandatory):** at order-creation time run, in a transaction:
  `UPDATE products SET stock = stock - :qty WHERE id = :id AND stock >= :qty` — **never before** order creation; rollback on failure. `stock` cannot go negative (CHECK).
- **FTS:** `search_tsv` maintained by trigger; GIN index.

---

## 6. Subscriptions & Subscription Lifecycle (free trial)

### `subscriptions` — seller subscription lifecycle
```
id uuid PK
owner_id uuid → profiles.id
entity_type text CHECK (entity_type IN ('shop','service_provider','brand'))
entity_id uuid                                 -- shops.id or service_providers.id
plan text CHECK (plan IN ('starter','growth','business','unlimited_plus'))
product_limit int null CHECK (product_limit IS NULL OR product_limit >= 0)   -- 15 | 30 | 50 | null (unlim)
amount bigint CHECK (amount >= 0)              -- integer TZS (PROPOSED — see §6 Subscriptions)
status text CHECK (status IN ('pending','active','expired','canceled'))
trial_status text CHECK (trial_status IN ('in_trial','trial_expired','billing_active','canceled'))
trial_start timestamptz null
trial_end timestamptz null
trial_days int default 60                      -- 2 months
billing_status text CHECK (billing_status IN ('trial_active','billing_active','billing_due','canceled'))
payment_verified boolean default false
started_at timestamptz
ends_at timestamptz
created_at timestamptz
updated_at timestamptz
```
- **Business rules:**
  - Subscription created **only after admin approval** (and legal acceptance — see §13 Legal & Governance).
  - **Two-month free trial:** no fee is deducted during the trial. `trial_status='in_trial'` from approval for `trial_days=60`.
  - **Trial notification** scheduled at `trial_end - N days` (see TAD §14 Background Processing).
  - **Billing begins only after the trial ends.** Billing collection method = **unresolved** (not specified).
  - Store/provider becomes `status='active'` only after approval + provisioning. Visibility ends on `status='expired'`/`'canceled'` or `trial_status='canceled'`.
  - **No unauthorized/unexpected deductions.**
- **Index:** `(entity_type, entity_id)` unique partial for active/in-trial.
- **DB-enforced:** `status`, `trial_status`, `billing_status`, `payment_verified` are **revoked from authenticated role** — only server/security-definer sets them.

### `payments`
```
id uuid PK
order_id uuid null                              -- NOTE: V1 does NOT process buyer purchase payments (see PRD §6 N)
subscription_id uuid null
brand_placement_id uuid null
amount bigint CHECK (amount >= 0)
currency text default 'TZS'
provider text null                               -- unresolved for subscription billing
provider_ref text UNIQUE nullable                -- idempotency key (brand/subscription payments)
status text CHECK (status IN ('pending','verified','failed','refunded'))
verified_at timestamptz
created_at timestamptz
```
- **RLS:** **no client read**; server-only.
- **Separation:** payments on this table are for **subscription billing and brand placements** — **not** buyer purchases in V1.

---

## 7. Commerce (external buyer-to-seller payments — V1)

### `carts` / `cart_items` (client-side / convenience)
```
carts(id uuid PK, buyer_id uuid→profiles.id, created_at)
cart_items(id uuid PK, cart_id uuid→carts.id, product_id uuid→products.id, qty int CHECK (qty > 0), unit_price bigint CHECK (unit_price >= 0))
```

### `orders` — order status SEPARATE from payment confirmation status
```
id uuid PK
buyer_id uuid → profiles.id
shop_id uuid → shops.id
status text CHECK (status IN ('pending_payment','confirmed','shipped','completed','cancelled','refunded'))
payment_confirmation_status text CHECK (payment_confirmation_status IN ('unverified','buyer_submitted','verified_by_seller','rejected'))
payment_reference text null
payment_submitted_at timestamptz null
total_amount bigint CHECK (total_amount >= 0)  -- integer TZS (not processed by ShopNekt)
currency text default 'TZS'
idempotency_client_key text UNIQUE nullable
created_at timestamptz
updated_at timestamptz
delivered_at timestamptz null
```
- **RLS:** read buyer or shop owner; write server-only.
- **Order status ≠ payment confirmation status** (separate columns).
- **Idempotency:** `idempotency_client_key UNIQUE` at checkout.
- **Atomic inventory:** reservation at order-creation time (§5); idempotent via client key.
- **No buyer payment capture in V1:** the order is created even though payment is NOT processed by ShopNekt; buyer pays seller directly; seller verifies payment confirmation and flips `payment_confirmation_status` to `'verified_by_seller'`.
- **Audit trail:** payment-confirmation submit + verify must write `audit_logs`.

### `order_items`
```
id uuid PK
order_id uuid → orders.id
product_id uuid → products.id
qty int CHECK (qty > 0)
unit_price bigint CHECK (unit_price >= 0)  -- integer TZS (price snapshot at time of order)
```

---

## 8. Promotion

### `brand_showcases`
```
id uuid PK
owner_id uuid → profiles.id
name text
logo_url text
industry text
location text
contacts jsonb
social_links jsonb null
website text null
store_link uuid null → shops.id
description text
created_at timestamptz
```
### `brand_showcase_placements` (active DERIVED — not stored flag)
```
id uuid PK
brand_id uuid → brand_showcases.id
plan text CHECK (plan IN ('day','week','month'))
price bigint CHECK (price >= 0)   -- 5000 | 20000 | 50000 (integer TZS)
start_ts timestamptz
end_ts timestamptz CHECK (end_ts > start_ts)
payment_id uuid → payments.id
```
- **`active` is derived** (payment `status='verified'` AND `now() BETWEEN start_ts AND end_ts`) — **no hand-maintained `active` column**. Expiry enforced by cron to mark placements' payment/status; carousel queries derive active.

### `flash_deals` (atomic claim)
```
id uuid PK
product_id uuid → products.id
discount_percent int CHECK (discount_percent BETWEEN 1 AND 99)
start_ts timestamptz
end_ts timestamptz CHECK (end_ts > start_ts)
cap int CHECK (cap >= 1)
claimed int default 0 CHECK (claimed >= 0)
```
- **Atomic claim (mandatory):** `UPDATE flash_deals SET claimed = claimed + 1 WHERE id = :id AND end_ts > now() AND claimed < cap` — the constraint `claimed <= cap` is enforced in the server flow, NOT by a false-standing CHECK row.

### `group_buys` — manual seller verification (people count, no auto expiry/settlement/refund)
```
id uuid PK
product_id uuid → products.id
seller_id uuid → profiles.id
group_price bigint CHECK (group_price >= 0)
target_people int CHECK (target_people >= 1)
payment_instructions text
status text CHECK (status IN ('open','filled','completed'))
created_at timestamptz
```
### `group_buy_participants`
```
id uuid PK
group_buy_id uuid → group_buys.id
buyer_id uuid → profiles.id
paid boolean default false
verified boolean default false
verified_by uuid → profiles.id null
joined_at timestamptz
verified_at timestamptz null
UNIQUE (group_buy_id, buyer_id)      -- one participant per buyer (people count = unique buyers)
```
- **`current_people`** is **not** a hand-maintained column; it is **derived** as `COUNT(DISTINCT buyers)` via view/trigger (see §14 Indexes).
- **Joining does NOT constitute payment.** Payment verified manually by seller.
- **`verified`/`verified_by` columns: revoked from authenticated role** — only seller (group creator) may write them.
- **No auto expiry timer, no auto settlement/escrow/refund.**

---

## 9. Social (Vybe — no comments, no follows)

### `vybe_posts`
```
id uuid PK
author_id uuid → profiles.id
body text
media text[]
linked_type text CHECK (linked_type IN ('product','store') OR linked_type IS NULL)
linked_id uuid null
created_at timestamptz
deleted_at timestamptz null
```
### `vybe_interactions` — only like/share/save (COMMENT & FOLLOW removed)
```
id uuid PK
post_id uuid → vybe_posts.id
user_id uuid → profiles.id
type text CHECK (type IN ('like','share','save'))
created_at timestamptz
UNIQUE (post_id, user_id, type)
```

---

## 10. Communication & Notifications

### `conversations` — canonicalized (no duplicate pairs)
```
id uuid PK
participant_a uuid → profiles.id
participant_b uuid → profiles.id
created_at timestamptz
UNIQUE (LEAST(participant_a, participant_b), GREATEST(participant_a, participant_b))
```
(canonical ordering enforced by trigger/exclusion constraint)

### `messages`
```
id uuid PK
conversation_id uuid → conversations.id
sender_id uuid → profiles.id
body text
media text[]
created_at timestamptz
```
### `message_reads` — per-participant read state
```
id uuid PK
message_id uuid → messages.id
user_id uuid → profiles.id
read_at timestamptz
UNIQUE (message_id, user_id)
```

### `notifications`
```
id uuid PK
user_id uuid → profiles.id
type text CHECK (type IN ('order','payment','approval','trial_expiry','deal','group_buy','message','system'))
payload jsonb
read boolean default false
created_at timestamptz
```
- **Backend-driven unread indicators:** homepage reads `notifications.read` and per-participant message-read state server-side — never trust client-only counters.

### `notification_preferences`
```
user_id uuid PK → profiles.id
channels jsonb
muted_types text[]
```
- **Trial expiry notification** is a critical type (not muted).

---

## 11. Discovery & Localization

### `markets` (reference — 4 product markets only)
```
code text PK CHECK (code IN ('fashion','electronics','vehicle','homeliving'))
label text
```
### `languages` (proposed — final list pending owner)
```
code text PK
name text
direction text CHECK (direction IN ('ltr','rtl'))  -- ar -> rtl
```
### `translations`
```
id uuid PK
entity text
entity_id uuid
field text
locale text
value text
UNIQUE (entity, entity_id, field, locale)
```
- **Rule:** never fabricate; UI falls back to original when no row exists.

---

## 12. Preferred Shops (NEW — was missing)

### `preferred_shops`
```
id uuid PK
buyer_id uuid → profiles.id
shop_id uuid → shops.id
created_at timestamptz
UNIQUE (buyer_id, shop_id)
```
- **RLS:** buyer only; no public read of preferred lists.

---

## 13. Governance

### `legal_documents` (versioned)
```
id uuid PK
slug text
title text
version int
body text
effective_at timestamptz
retired_at timestamptz null
UNIQUE (slug, version)
```
### `legal_acceptances`
```
id uuid PK
user_id uuid → profiles.id
doc_slug text
version int
accepted_at timestamptz
UNIQUE (user_id, doc_slug, version)
```
- **Acceptance gate:** before selling (seller registration), the seller must have recorded acceptance for the current version of required documents (ToS, Privacy, Seller Agreement, Subscription/Billing, Refund/Cancellation per owner-specified scope — see Open Questions).

### `audit_logs` (append-only — revoked DELETE/UPDATE)
```
id uuid PK
actor_id uuid null
action text
target_type text
target_id uuid
before jsonb
after jsonb
created_at timestamptz
```
- **RLS:** insert by server (security definer) only; **no client read**; **DELETE/UPDATE revoked**.

### `moderation_flags`
```
id uuid PK
reporter_id uuid → profiles.id
target_type text CHECK (target_type IN ('post','product','service','shop','brand'))
target_id uuid
reason text
status text CHECK (status IN ('open','resolved','dismissed'))
created_at timestamptz
```

---

## 14. Relationships & Indexes (text)
```
auth.users ──1:1── profiles
profiles ──1:1── shops (V1; multi-shop ready) ──1:N── products ──N:1── shop_categories ──N:1── markets
profiles ──1:1── service_providers ──N:1── service_categories
profiles ──1:N── subscriptions (shop|service|brand)
profiles ──1:N── orders ──1:N── order_items ; orders ──1:1── (no buyer payment — external)
brand_showcases ──1:N── brand_showcase_placements ──1:1── payments
products ──1:N── flash_deals ; products ──1:N── group_buys ──1:N── group_buy_participants
brand_showcases ──1:N── (placement) ; store_link → shops
profiles ──1:N── vybe_posts ; vybe_posts ──1:N── vybe_interactions (like/share/save)
profiles ──1:N── preferred_shops ──M:1── shops
profiles ──1:N── conversations ──1:N── messages ──1:N── message_reads
profiles ──1:N── notifications ; profiles ──1:N── legal_acceptances
languages/translations ── attach to translatable entities
```

**Indexes (recommended):**
- `shops(owner_id)` partial unique; `shops(slug)` unique; `shops(status)`; `shops(address_city)`; `shops(lat,lng)` (restricted view).
- `products(shop_id)`, `products(category_id)`, `products(market)`; `products(search_tsv)` GIN.
- `service_providers(lat,lng)` GiST; `(category_id)`; `(status)`; `(address_city)`.
- `orders(buyer_id, status, created_at)`; `orders(shop_id)`; `orders(payment_confirmation_status)`.
- `payments(provider_ref)` unique.
- `subscriptions(owner_id, entity_id)` unique partial for active/in-trial.
- `brand_showcase_placements(start_ts, end_ts)`.
- `translations(entity, entity_id, field, locale)` unique.
- `group_buys(product_id, status)`; `group_buy_participants(group_buy_id)`; `(group_buy_id, buyer_id)` unique.
- `preferred_shops(buyer_id, shop_id)` unique.
- `conversations(LEAST(a,b), GREATEST(a,b))` unique; `messages(conversation_id, created_at)`; `message_reads(message_id, user_id)` unique.
- `notifications(user_id, read)`; `audit_logs(actor_id, created_at)`.

---

## 15. Security Model (RLS + server enforcement)

| Table | Public read | Write |
|---|---|---|
| profiles | **self only** (private) | self |
| shops | restricted public view (active) | owner (metadata); privileged cols server-only |
| service_providers | restricted public view (active) | owner (metadata); privileged cols server-only |
| products | active shop+product (via public view) | shop owner |
| orders | buyer or shop owner | server |
| order_items | via order visibility | server |
| payments | none | server |
| subscriptions | owner (own) | server (codes: privileged) |
| seller_payment_details | checkout view only | owner |
| group_buys | open group (business info) | seller |
| group_buy_participants | participant/roster | buyer (own `paid`), seller (verify) — col-split |
| vybe_posts | public | author |
| vybe_interactions | public | self |
| preferred_shops | buyer only | buyer |
| conversations/messages/message_reads | participants | participants |
| notifications | owner | server |
| audit_logs / admin_roles | none | server-only |

**Principle:** No client write to money/audit/subscription/privileged-state tables; all such writes occur in server Route Handlers/security-definer paths after re-validating ownership/permissions. RLS is the backstop, never the only control. **State transitions on `status`/`trial`/`payment_verified`/`verified` columns cannot be done by the authenticated owner** — only server sets them.

---

## 16. Restricted Public Views (mandatory — corrects Claude audit finding)

Public listing/discovery queries must go through **views**, not raw tables:
- `shops_public` — `name`, `slug`, `description`, `logo_url`, `cover_url` (opt-in), `address_city` (coarse), `phone`/`whatsapp` (business contact), `payment_details_id` (for checkout only via checkout view), `status='active'` filter, `template_id`? (no). **Excludes:** exact `address`, `lat`, `lng`, `rejection_reason`, private profile fields.
- `service_providers_public` — `business_name`, `slug`, `description`, `address_city` (coarse), `working_days`, `open_time`/`close_time`, `photos`, `facilities`, `pricing_notes`, `phone`/`alt_phone`/`email`/`whatsapp`, `status='active'` filter. **Excludes:** exact `address`, `lat`, `lng`, `rejection_reason`, personal data.
- `checkout_payment_details` — `entity_kind`, `entity_id`, `method`, `payment_number`, `payment_instructions` (checkout flow only).
- `shops` and `service_providers` underlying tables are NEVER queried by public/SSR pages directly.

---

## 17. Account Deletion & Retention
- On profile deletion: soft-delete dependent shops/providers (`deleted_at`); **retain orders** for invoicing/audit; **anonymize vybe posts** (author_id scrubbed, post retained or deleted per policy); **revoke sessions**; legal acceptances retained for compliance.
- **Cascade rules:** define explicit FK cascade behavior in migration; default = no destructive cascade on orders/audit_logs.

---

## 18. Migration Strategy
- All schema changes are **versioned migration files** (Supabase CLI / SQL), reviewed in PRs.
- Seed reference data (`markets`, `languages`, `shop_categories`, `service_categories`, `store_templates`, `legal_documents`) via idempotent seed migrations.
- **Current restriction:** No migrations executed yet; this document is the proposed design.

---

## 19. Open Data Questions
- Seller subscription pricing — finalized only after owner confirms boundary at 30.
- Subscription billing collection method (provider, lifecycle).
- Trial activation point (do it at approval-activation or store-activation).
- `service_offerings` in V1 — confirm whether needed.
- Search engine (native PG FTS vs external).
- Account-deletion cascading retention policy.
- Conversations/notifications channels (email/push).

*End of Database Design (Revision 2).*
