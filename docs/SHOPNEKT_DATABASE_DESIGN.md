# ShopNekt V1 — Database Design

| Field | Value |
|---|---|
| Product | ShopNekt V1 |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT — pending owner approval** |
| Version | 1.0 |
| Engine | Supabase PostgreSQL 17 |
| Companion docs | `SHOPNEKT_PRD.md`, `SHOPNEKT_TAD.md` |

> All tables live in schema `public` (Supabase default). RLS is **enabled on every table**. Money is stored as **bigint minor units** (TZS cents) to avoid float errors. Timestamps are `timestamptz` (UTC). Soft-delete via `deleted_at` where reversible.

---

## 1. Entity Overview

| Group | Tables |
|---|---|
| Identity | `profiles`, `admin_roles` |
| Selling | `shops`, `shop_categories`, `product_categories`, `products`, `store_templates` |
| Services | `service_providers`, `service_categories`, `service_offerings` |
| Commerce | `carts`, `cart_items`, `orders`, `order_items`, `payments`, `subscriptions` |
| Promotion | `brand_showcases`, `brand_showcase_placements`, `flash_deals`, `group_buys`, `group_buy_participants` |
| Social | `vybe_posts`, `vybe_interactions`, `follows` |
| Comm | `conversations`, `messages`, `notifications`, `notification_preferences` |
| Discovery | `markets`, `languages`, `translations` |
| Governance | `legal_documents`, `legal_acceptances`, `audit_logs`, `moderation_flags` |
| Geo | embedded `lat`/`lng` columns + `service_categories` location |

---

## 2. Identity & Access

### `profiles` (1—1 `auth.users`)
```
id uuid PK → auth.users.id
display_name text
avatar_url text
language text default 'en'          -- ISO code from languages
location_preference jsonb           -- {country, region, city, lat, lng}
role text default 'buyer'           -- buyer | seller_product | seller_service | admin | moderator
seller_type text                    -- none | product | service
created_at, updated_at timestamptz
deleted_at timestamptz null
```
- **RLS:** select self + public business fields (name/avatar) for other users; update self only.

### `admin_roles`
```
id uuid PK
user_id uuid → auth.users.id
role text                            -- admin | moderator
scopes text[]                       -- seller:approve, content:moderate, ...
granted_by uuid
created_at timestamptz
```
- **RLS:** no client access; server-only (security definer).

---

## 3. Selling Side (Product Shops) — distinct model

### `shops`
```
id uuid PK
owner_id uuid → profiles.id
name text
slug text UNIQUE
description text
logo_url text
cover_url text
template_id uuid → store_templates.id
status text                         -- draft | pending | approved | rejected | active | suspended
rejection_reason text
subscription_id uuid → subscriptions.id
address text
lat double precision
lng double precision
phone text, email text, whatsapp text
created_at, updated_at, deleted_at
```
- **One-shop rule (V1):** partial unique index `WHERE status <> 'rejected' AND deleted_at IS NULL` on `owner_id`.
- **RLS:** public **read** only where `status='active'`; **write** only `owner_id = auth.uid()`.

### `shop_categories` (taxonomy)
```
id uuid PK
name text
market text                         -- fashion | electronics | vehicle | homeliving
parent_id uuid null (self-ref)
```
### `product_categories` (shop→category join with market mapping)
```
shop_id uuid → shops.id
category_id uuid → shop_categories.id
PRIMARY KEY (shop_id, category_id)
```

### `products`
```
id uuid PK
shop_id uuid → shops.id
category_id uuid → shop_categories.id
market text                         -- denormalized from category for query speed
title text
description text
price bigint                        -- minor units
currency text default 'TZS'
stock int
status text                        -- active | inactive | sold_out
images text[]
created_at, updated_at, deleted_at
```
- **RLS:** public read where `shop.status='active'` AND `products.status='active'`; write only shop owner (via FK check to `shops.owner_id`).
- **FTS:** `tsvector` column `search_tsv` maintained by trigger; GIN index.

### `store_templates`
```
id uuid PK
name text
category_tags text[]
theme_ref text
layout_config jsonb
```

---

## 4. Services Side — distinct model

### `service_providers`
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
working_days text[]                 -- Mon..Sun
open_time time, close_time time
photos text[]
facilities text[]
pricing_notes text
status text                         -- draft|pending|approved|rejected|active|suspended
subscription_id uuid → subscriptions.id
created_at, updated_at, deleted_at
```
- **RLS:** public read where approved+active; write only owner.
- **Geo query:** `earthdistance(ll_to_earth(lat,lng), ll_to_earth(:lat,:lng))` with GiST index on `(lat,lng)`.

### `service_categories`
```
id uuid PK
name text
parent_id uuid null
```

### `service_offerings` (optional granular services within a provider)
```
id uuid PK
provider_id uuid → service_providers.id
title text
price bigint null
duration_minutes int null
```

---

## 5. Commerce

### `carts` / `cart_items`
```
carts(id uuid PK, buyer_id uuid→profiles.id, created_at)
cart_items(id, cart_id, product_id, qty int, unit_price bigint)
```
### `orders`
```
id uuid PK
buyer_id uuid → profiles.id
shop_id uuid → shops.id
status text      -- pending_payment | paid | fulfilled | completed | cancelled | refunded
total_amount bigint
currency text
created_at, updated_at
```
### `order_items`
```
id, order_id, product_id, qty, unit_price bigint
```
### `payments`
```
id uuid PK
order_id uuid null
subscription_id uuid null
amount bigint
currency text
provider text
provider_ref text UNIQUE        -- idempotency key
status text                      -- pending|verified|failed|refunded
verified_at timestamptz
```
### `subscriptions`
```
id uuid PK
owner_id uuid → profiles.id
entity_type text                 -- shop | service_provider | brand
entity_id uuid
plan text
amount bigint
status text                      -- pending|active|expired|canceled
started_at, ends_at timestamptz
payment_verified boolean default false
```

---

## 6. Promotion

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
created_at
```
### `brand_showcase_placements`
```
id uuid PK
brand_id uuid → brand_showcases.id
plan text                        -- day | week | month
price bigint                     -- 500000 | 2000000 | 5000000 (TZS cents)
start_ts timestamptz
end_ts timestamptz
payment_id uuid → payments.id
active boolean                   -- derived/maintained by cron
```
- **Business rule:** placement public only when `payment.status='verified'` AND `now() BETWEEN start_ts AND end_ts`.

### `flash_deals`
```
id, product_id → products.id, discount_percent int, start_ts, end_ts, cap int, claimed int
```
### `group_buys`
```
id, product_id, target_qty int, current_qty int, tier_prices jsonb, start_ts, end_ts, status
```
### `group_buy_participants`
```
id, group_buy_id, buyer_id, qty, joined_at
```

---

## 7. Social & Communication

### `vybe_posts`
```
id, author_id → profiles.id, body text, media text[], linked_type text null, linked_id uuid null, created_at, deleted_at
```
### `vybe_interactions` (like/comment/share)
### `follows` (follower_id, followee_id)
### `conversations` (id, participant_a, participant_b, created_at)
### `messages` (id, conversation_id, sender_id, body text, media text[], created_at, read_at)
### `notifications` (id, user_id, type, payload jsonb, read boolean, created_at)
### `notification_preferences` (user_id PK, channels jsonb, muted_types text[])

---

## 8. Discovery & Localization

### `markets` (enum-like reference)
```
code text PK   -- fashion | electronics | vehicle | homeliving
label text
```
### `languages`
```
code text PK   -- en | sw | ar | fr | pt | ha (proposed; final TBC)
name text
direction text -- ltr | rtl
```
### `translations`
```
id uuid PK
entity text          -- e.g. 'product','service_provider','legal_document'
entity_id uuid
field text           -- e.g. 'title','description'
locale text          -- language code
value text
UNIQUE (entity, entity_id, field, locale)
```
- **Rule:** never fabricate; UI falls back to default/original when no row exists.

---

## 9. Governance

### `legal_documents`
```
id, slug text, title text, version int, body text, effective_at, retired_at null
UNIQUE (slug, version)
```
### `legal_acceptances`
```
id, user_id, doc_slug, version, accepted_at
```
### `audit_logs` (append-only)
```
id, actor_id uuid, action text, target_type text, target_id uuid, before jsonb, after jsonb, created_at
```
- **RLS:** insert by server (security definer) only; no client select.
### `moderation_flags`
```
id, reporter_id, target_type, target_id, reason, status, created_at
```

---

## 10. Relationships Diagram (text)

```
auth.users ──1:1── profiles
profiles ──1:1── shops (V1; multi-shop ready) ──1:N── products ──N:1── shop_categories ──N:1── markets
profiles ──1:1── service_providers ──N:1── service_categories
shops ──N:N── shop_categories (product_categories)
profiles ──1:N── orders ──1:N── order_items ; orders ──1:1── payments
profiles ──1:N── subscriptions (shop|service|brand)
brand_showcases ──1:N── brand_showcase_placements ──1:1── payments
products ──1:N── flash_deals ; products ──1:N── group_buys ──1:N── group_buy_participants
profiles ──1:N── vybe_posts ; profiles─N:N─profiles (follows)
profiles ──1:N── conversations ──1:N── messages
profiles ──1:N── notifications
languages/translations ── attach to translatable entities
```

---

## 11. Indexes (recommended)

- `shops(owner_id)` partial unique (one-shop rule)
- `shops(slug)` unique; `shops(status)`; `shops(lat,lng)` (btree/gist)
- `products(shop_id)`, `products(category_id)`, `products(market)`
- `products(search_tsv)` GIN (trigram/tsvector)
- `service_providers(lat,lng)` GiST; `service_providers(category_id)`; `service_providers(status)`
- `orders(buyer_id, status, created_at)`; `orders(shop_id)`
- `payments(provider_ref)` unique
- `brand_showcase_placements(start_ts, end_ts, active)`
- `translations(entity, entity_id, field, locale)` unique
- `group_buys(product_id, status)`

---

## 12. Security Model (RLS summary)

| Table | Public read | Write owner | Admin |
|---|---|---|---|
| profiles | business fields only | self | server |
| shops | active only | owner | server |
| service_providers | approved+active | owner | server |
| products | active+shop active | shop owner | server |
| orders | buyer or shop owner | server | server |
| payments | none (server) | server | server |
| messages/conversations | participants | participants | server |
| notifications | owner | server | server |
| audit_logs | none | server-only | server-only |
| admin_roles | none | server-only | server-only |

**Principle:** No client write to money/audit/admin tables; all such writes occur in server Route Handlers using the **service role**, after re-validating ownership and permissions. RLS is a backstop, not the only control.

---

## 13. Migration Strategy

- All schema changes are **versioned migration files** (Supabase CLI / SQL), reviewed in PRs.
- Seed reference data (`markets`, `languages`, `shop_categories`, `service_categories`, `store_templates`) via idempotent seed migrations.
- **Current restriction:** No migrations have been executed yet; this document is the proposed design for owner approval.

---

## 14. Open Data Questions (see Decision Log)

- Exact seller subscription plan tiers/prices.
- Whether `profiles.seller_type` allows both product+service.
- TZS minor-unit naming/standard (cents vs smallest unit).
- Need for `service_offerings` granularity in V1.
- Search scale → native PG FTS vs external engine.

*End of Database Design.*
