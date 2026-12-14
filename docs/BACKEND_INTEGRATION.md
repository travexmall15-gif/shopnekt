# Backend Integration Documentation — ShopNekt

This document maps every functional area to its required backend integration. Nothing is applied yet — **Supabase migrations, RLS policies and data are owner-gated**.

## Environment variables (server-only are NEVER browser-exposed)

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser-safe | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe | Publishable/anon key |
| `NEXT_PUBLIC_SITE_URL` | Browser-safe | Canonical URL (OG/sitemap) |
| `SUPABASE_SECRET_KEY` | Server-only | Service-role (server actions, admin) — NEVER `NEXT_PUBLIC_` |
| `SUPABASE_DB_URL` | Server-only | Migrations/seed only |

No real credentials appear in the repo. `.env.example` is placeholders-only.

## Feature → required integration map

| Area | Backend dependency |
|---|---|
| Auth (sign-in/up) | Supabase Auth — email/password; callback via `app/auth/callback/route.ts` |
| Profile | `profiles` table (1—1 with auth.users), restricted public views |
| Seller onboarding | `shops` / `service_providers` onboarding flow + `legal_acceptances` gate |
| Seller dashboard | `orders`, `shops`, `subscriptions`, `seller_payment_details`, `group_buy_participants` (verification queue) |
| Product marketplace | `products`, `product_categories`, restricted public view (active shops × active products) |
| Find Services | `service_providers` + `service_categories`, restricted public view (coarse city only) |
| Brand Showcase | `brand_showcases` + `brand_showcase_placements` (derived active) |
| Vybe | `vybe_posts` + `vybe_interactions` (like/share/save) |
| Flash Deals | `flash_deals` (atomic claim enforced server-side) |
| Group Buy | `group_buys` + `group_buy_participants` (people count = unique buyers, atomic) |
| Messaging | `conversations` + `messages` + `message_reads` (per-participant read state) |
| Notifications | `notifications` + `notification_preferences` |
| Orders & checkout | `orders` + `order_items` + `seller_payment_details` (external payments, status ≠ payment confirmation) |
| Preferred Shops | `preferred_shops` (unique (buyer_id, shop_id)) |
| Settings | `profiles`, `notification_preferences`, `languages`/`translations` |
| Admin | `admin_roles` + `audit_logs` (server-only, append-only) |
| 360 AI | AI proxy (Edge function) + consent logging — **not yet approved** |
| Multilingual | `translations` table + language switcher; English is complete, others fall back |
| PWA | Manifest (done) + service worker (done); push notifications TBD |
| SEO | Sitemap/robots (done); structured data on public pages (done) |

## Out of scope / unresolved (owner decisions required)

- Subscription payment collection method (not specified — do not invent).
- Exact 6-language final list (en/sw/ar registered; sw/ar are English fallbacks).
- Trial activation point (proposed: at approval + provisioning).
- The "≤30 vs 30–50" boundary overlap — owner must confirm before enforcement.
- Push notifications, realtime, custom domain, search engine — all unresolved.
- Storage (logos/covers/photos/avatars) — buckets defined in `docs/SHOPNEKT_TAD.md` §7.

## Integration steps (owner-gated, do NOT run without approval)

1. Owner confirms the Supabase project and runs migrations (never in this sprint).
2. Owner confirms RLS policies (`docs/SHOPNEKT_TAD.md` §8).
3. Owner sets production env vars in Vercel.
4. Owner verifies restricted public views and activation gates.
