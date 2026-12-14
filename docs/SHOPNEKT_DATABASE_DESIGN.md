# ShopNekt V1 — Database Design

| Field | Value |
|---|---|
| Product | ShopNekt V1 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT (Revision 1) — pending owner approval** |
| Version | 1.1 |
| Engine | Supabase PostgreSQL 17 |
| Companion docs | `SHOPNEKT_PRD.md`, `SHOPNEKT_TAD.md` |

> All tables live in schema `public` (Supabase default). **RLS is enabled on every table.**
> **Monetary unit (mandatory correction):** the Tanzanian shilling has no fractional subunit in practical use, so all amounts are stored as **integer TZS whole units** (`bigint`), never fractional "cents". Display renders the integer with thousands separators (e.g., `20000` → "TZS 20,000") — **no division/multiplication, so no rounding errors**.
> Timestamps are `timestamptz` (UTC). Soft-delete via `deleted_at` where reversible.

---

## 1. Monetary Units (financial data)
- **Canonical unit:** integer **TZS whole shillings** (`bigint`).
- **No fractional subunit**; do **not** store or divide cents.
- **Mapping:** displayed price = stored integer exactly (`bigint` → "TZS 20,000").
- **Validation:** server rejects non-integer/negative amounts; prices entered as integer TZS only.
- **History caution:** `plans`/brand pricing/orders must all use the same integer-TZS convention.

---

## 2. Entity Overview

| Group | Tables |
|---|---|
| Identity (private) | `profiles`, `admin_roles` |
| Business profile (public) | `shops`, `shop_categories`, `product_categories`, `service_providers`, `service_categories` |
| Selling | `products`, `store_templates` |
| Commerce | `carts`, `cart_items`, `orders`, `order_items`, `payments`, `subscriptions` |
| Promotion | `brand_showcases`, `brand_showcase_placements`, `flash_deals`, `group_buys`, `group_buy_participants` |
| Social | `vybe_posts`, `vybe_interactions` (like/share/save only) |
| Comm | `conversations`, `messages`, `notifications`, `notification_preferences` |
| Discovery | `markets`, `languages`, `translations` |
| Governance | `legal_documents`, `legal_acceptances`, `audit_logs`, `moderation_flags` |

---

## 3. Identity & Access (PRIVATE)

### `profiles` — personal account data (PRIVATE)
```
id uuid PK → auth.users.id
display_name text
avatar_url text
email text                     -- private
phone text                     -- private (optional)
language text default 'en'     -- ISO code from languages
location_preference jsonb      -- {country, region, city, lat, lng} -- private preference
role text default 'buyer'       -- buyer | seller_product | seller_service | admin | moderator
seller_type text                -- none | product | service
created_at, updated_at timestamptz
deleted_at timestamptz null
```
- **RLS:** **select self only**; update self only. Personal data is **never** returned to other users or public/SSR queries. Public pages read business tables only.

### `admin_roles`
```
id uuid PK
user_id uuid → auth.users.id
role text                       -- admin | moderator
scopes text[]                   -- seller:approve, content:moderate, brand:validate, category:manage, user:manage, audit:view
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
slug text UNIQUE
description text
logo_url text
cover_url text
template_id uuid → store_templates.id
status text                      -- draft | pending | approved | rejected | active | suspended
rejection_reason text
subscription_id uuid → subscriptions.id
address text
lat double precision
lng double precision
phone text, email text, whatsapp text
created_at, updated_at, deleted_at
```
- **One-shop rule (V1):** partial unique index on `owner_id` `WHERE status <> 'rejected' AND deleted_at IS NULL`.
- **RLS:** **public read** only where `status='active'`; **write** only `owner_id = auth.uid()`; admins via server.
- **Server enforcement:** store becomes `active` **only** when `status='approved'` AND `subscriptions.payment_verified=true`.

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
address text
phone text, alt_phone text, email text, whatsapp text
working_days text[]
open_time time, close_time time
photos text[]
facilities text[]
pricing_notes text
status text                      -- draft|pending|approved|rejected|active|suspended
subscription_id uuid → subscriptions.id
created_at, updated_at, deleted_at
```
- **RLS:** **public read** only where approved + active; **write** only owner (via FK to `profiles.owner_id`).
- **Geo query:** GiST (`earthdistance`) for radius discovery.

### `shop_categories` / `product_categories`
```
shop_categories(id uuid PK, name text, market text -- fashion|electronics|vehicle|homeliving, parent_id uuid null)
product_categories(shop_id uuid→shops.id, category_id uuid→shop_categories.id, PRIMARY KEY(shop_id, category_id))
```
### `service_categories`
```
id uuid PK, name text, parent_id uuid null
```
### `store_templates`
```
id uuid PK, name text, category_tags text[], theme_ref text, layout_config jsonb
```

---

## 5. Products & Selling

### `products`
```
id uuid PK
shop_id uuid → shops.id
category_id uuid → shop_categories.id
market text                      -- denormalized from category for fast query
title text
description text
price bigint                     -- integer TZS whole units (no cents)
currency text default 'TZS'
stock int
status text                      -- active | inactive | sold_out
images text[]
created_at, updated_at, deleted_at
```
- **RLS:** public read where `shop.status='active'` AND `products.status='active'`; write only shop owner.
- **FTS:** `search_tsv` maintained by trigger; GIN index.

---

## 6. Subscriptions & Payment Verification

### `subscriptions` — seller subscription lifecycle
```
id uuid PK
owner_id uuid → profiles.id
entity_type text                  -- shop | service_provider | brand
entity_id uuid
plan text                         -- starter | growth | business | unlimited_plus
product_limit int                 -- 15 | 30 | 50 | null (unlimited)
amount bigint                     -- integer TZS (e.g., 20000 | 30000 | 50000 | 60000)
status text                       -- pending | active | expired | canceled
started_at, ends_at timestamptz
payment_verified boolean default false
created_at
```
- **Business rules:** subscription created **only after admin approval**; store/provider becomes public **only** when `status='active'` AND `payment_verified=true`; expiry cron flips `status='expired'` → visibility disabled.
- **Index:** `(entity_type, entity_id)` unique partial for active.

### `payments`
```
id uuid PK
order_id uuid null
subscription_id uuid null
amount bigint                     -- integer TZS
currency text default 'TZS'
provider text
provider_ref text UNIQUE          -- idempotency key
status text                       -- pending | verified | failed | refunded
verified_at timestamptz
```
- **RLS:** no client read; server-only.

---

## 7. Commerce

### `carts` / `cart_items`
```
carts(id uuid PK, buyer_id uuid→profiles.id, created_at)
cart_items(id uuid PK, cart_id uuid→carts.id, product_id uuid→products.id, qty int, unit_price bigint)  -- integer TZS
```
### `orders`
```
id uuid PK
buyer_id uuid → profiles.id
shop_id uuid → shops.id
status text      -- pending_payment | paid | fulfilled | completed | cancelled | refunded
total_amount bigint            -- integer TZS
currency text default 'TZS'
created_at, updated_at
```
### `order_items`
```
id, order_id uuid→orders.id, product_id, qty int, unit_price bigint  -- integer TZS
```

---

## 8. Promotion

### `brand_showcases`
```
id uuid PK
owner_id uuid → profiles.id
name text, logo_url text, industry text, location text
contacts jsonb
social_links jsonb null
website text null
store_link uuid null → shops.id
description text
created_at
```
### `brand_showcase_placements`
```
id uuid PK
brand_id uuid → brand_showcases.id
plan text                        -- day | week | month
price bigint                     -- 5000 | 20000 | 50000 (integer TZS)
start_ts, end_ts timestamptz
payment_id uuid → payments.id
active boolean                   -- maintained by cron when payment verified + within window
```

### `flash_deals`
```
id uuid PK, product_id uuid→products.id
discount_percent int
start_ts, end_ts timestamptz
cap int, claimed int
```
### `group_buys` — manual seller verification (no auto expiry/escrow/refund)
```
id uuid PK
product_id uuid → products.id
seller_id uuid → profiles.id            -- creator/verifier
group_price bigint                      -- integer TZS group price
target_people int                       -- number of people, NOT units
current_people int default 0
payment_instructions text               -- seller-provided bank/转账/M-Pesa instructions
status text                            -- open | filled | completed (no mandatory expiry)
created_at
```
### `group_buy_participants`
```
id uuid PK
group_buy_id uuid → group_buys.id
buyer_id uuid → profiles.id
paid boolean default false              -- buyer submitted "I've Paid"
verified boolean default false          -- set ONLY by seller
verified_by uuid → profiles.id null
joined_at, verified_at timestamptz
UNIQUE (group_buy_id, buyer_id)         -- one participant per buyer (people count = unique buyers)
```
- **Business rules:** joining does **not** constitute payment; payment verified manually by seller; **no expiry timer, no auto-settlement/escrow/refund**.

---

## 9. Social (Vybe — no comments, no follows)

### `vybe_posts`
```
id uuid PK
author_id uuid → profiles.id
body text
media text[]
linked_type text null             -- product | store
linked_id uuid null               -- products.id | shops.id
created_at, deleted_at
```
### `vybe_interactions` — only like/share/save (Comment & Follow removed)
```
id uuid PK
post_id uuid → vybe_posts.id
user_id uuid → profiles.id
type text                          -- like | share | save
created_at
UNIQUE (post_id, user_id, type)
```

---

## 10. Communication & Notifications

### `conversations`
```
id uuid PK, participant_a uuid→profiles.id, participant_b uuid→profiles.id, created_at
```
### `messages`
```
id uuid PK, conversation_id uuid→conversations.id, sender_id uuid→profiles.id
body text, media text[], created_at, read_at
```
### `notifications`
```
id uuid PK, user_id uuid→profiles.id, type text, payload jsonb
read boolean default false, created_at
```
### `notification_preferences`
```
user_id uuid PK → profiles.id, channels jsonb, muted_types text[]
```
- **Backend-driven unread indicators:** homepage reads `notifications.read` (and message unread count) server-side to render unread badges — never trust client-only counters.

---

## 11. Discovery & Localization

### `markets` (reference)
```
code text PK     -- fashion | electronics | vehicle | homeliving
label text
```
### `languages` (proposed — final list pending owner)
```
code text PK     -- en | sw | ar | fr | pt | ha
name text
direction text   -- ltr | rtl (ar -> rtl)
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

## 12. Governance

### `legal_documents` (versioned)
```
id uuid PK, slug text, title text, version int, body text, effective_at, retired_at null
UNIQUE (slug, version)
```
### `legal_acceptances`
```
id uuid PK, user_id uuid→profiles.id, doc_slug text, version int, accepted_at
```
### `audit_logs` (append-only)
```
id uuid PK, actor_id uuid null, action text, target_type text, target_id uuid, before jsonb, after jsonb, created_at
```
- **RLS:** insert by server (security definer) only; **no client read**.
### `moderation_flags`
```
id uuid PK, reporter_id uuid→profiles.id, target_type text, target_id uuid, reason text, status text, created_at
```

---

## 13. Relationships (text)
```
auth.users ──1:1── profiles
profiles ──1:1── shops (V1; multi-shop ready) ──1:N── products ──N:1── shop_categories ──N:1── markets
profiles ──1:1── service_providers ──N:1── service_categories
shops ──N:N── shop_categories (product_categories)
profiles ──1:N── orders ──1:N── order_items ; orders ──1:1── payments
profiles ──1:N── subscriptions (shop|service|brand)
brand_showcases ──1:N── brand_showcase_placements ──1:1── payments
products ──1:N── flash_deals ; products ──1:N── group_buys ──1:N── group_buy_participants
profiles ──1:N── vybe_posts ; vybe_posts ──1:N── vybe_interactions (like/share/save)
profiles ──1:N── conversations ──1:N── messages
profiles ──1:N── notifications
languages/translations ── attach to translatable entities
```

---

## 14. Indexes (recommended)
- `profiles(id)` — PK; `profiles(seller_type)` filter.
- `shops(owner_id)` partial unique (one-shop); `shops(slug)` unique; `shops(status)`; `shops(lat,lng)`.
- `products(shop_id)`, `products(category_id)`, `products(market)`; `products(search_tsv)` GIN.
- `service_providers(lat,lng)` GiST; `service_providers(category_id)`; `service_providers(status)`.
- `orders(buyer_id, status, created_at)`; `orders(shop_id)`.
- `payments(provider_ref)` unique.
- `brand_showcase_placements(start_ts, end_ts, active)`.
- `translations(entity, entity_id, field, locale)` unique.
- `group_buys(product_id, status)`; `group_buy_participants(group_buy_id)`; `(group_buy_id, buyer_id)` unique.
- `conversations(participant_a, participant_b)`; `messages(conversation_id, created_at)`.

---

## 15. Security Model (RLS summary)

| Table | Public read | Write |
|---|---|---|
| profiles | **self only** (private) | self |
| shops | active only (business) | owner |
| service_providers | approved+active (business) | owner |
| products | active shop+product | shop owner |
| orders | buyer or shop owner | server |
| payments | none | server |
| subscriptions | owner (own) | server |
| group_buys | open group (business info) | seller |
| group_buy_participants | participant | buyer (join/paid), seller (verify) |
| vybe_posts | public | author |
| vybe_interactions | public | self |
| conversations/messages | participants | participants |
| notifications | owner | server |
| audit_logs / admin_roles | none | server-only |

**Principle:** No client write to money/audit/subscription tables; all such writes occur in server Route Handlers using the service role, after re-validating ownership/permissions. RLS is the backstop, never the only control.

**Server-side enforcement (defense in depth):** every mutation re-checks `auth.uid()` → `profiles.id` → ownership/role before any write.

---

## 16. Migration Strategy
- All schema changes are **versioned migration files** (Supabase CLI / SQL), reviewed in PRs.
- Seed reference data (`markets`, `languages`, `shop_categories`, `service_categories`, `store_templates`) via idempotent seed migrations.
- **Current restriction:** No migrations executed yet; this document is the proposed design for owner approval.

---

## 17. Open Data Questions (see Decision Log)
- Seller subscription plan boundaries (30-product overlap flagged).
- Whether `profiles.seller_type` allows both product+service (V1: single type).
- Payment provider (gates Phases 2-3).
- Search engine (native PG FTS vs external).

*End of Database Design (Revision 1).*
