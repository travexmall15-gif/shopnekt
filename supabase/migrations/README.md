# Migrations (NOT YET WRITTEN — do not treat this directory as usable)

Per the blueprint (`docs/SHOPNEKT_DATABASE_DESIGN.md §18`), all schema changes
are versioned migrations reviewed in PRs.

**Gate:** migrations are written ONLY after the owner (1) reauthenticates the
Supabase connection and (2) approves the design against the live project.

Planned (NOT EXECUTED) order of work:
1. `001_extensions.sql` — pgcrypto, uuid, unaccent, pg_trgm (design doc §14)
2. `002_reference_data.sql` — markets, languages, shop_categories,
   service_categories, store_templates (idempotent seed)
3. `003_profiles_shops.sql` — profiles, admin_roles, shops, service_providers,
   shop_categories, seller_payment_details
4. `004_products.sql` — products
5. `005_subscriptions.sql` — subscriptions, payments
6. `006_commerce.sql` — carts, orders, order_items
7. `007_promotion.sql` — brand_showcases, brand_showcase_placements,
   flash_deals, group_buys, group_buy_participants
8. `008_social.sql` — vybe_posts, vybe_interactions (like/share/save only)
9. `009_comm.sql` — conversations, messages, message_reads, notifications,
   notification_preferences
10. `010_preferred_shops.sql` — preferred_shops
11. `011_governance.sql` — legal_documents, legal_acceptances, audit_logs,
    moderation_flags
12. `012_views_rls.sql` — restricted public views (field allow-list) + RLS policies
13. `013_seed.sql` — reference-data seed (idempotent)

Note: this is the intended PLAN, not a finished schema. Every migration must
re-validate against the authoritative database design doc before it is applied.
No migration has been generated, validated or run this session.
