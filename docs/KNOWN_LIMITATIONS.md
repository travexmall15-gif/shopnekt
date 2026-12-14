# Known Limitations & Pending Implementation — ShopNekt V1

This list is honest and maintained by the code — not a wish list.

## Pending / honest pending states
- **All live data**: every data-backed page renders an honest pending/empty state until the Supabase backend is connected. No fabricated listings, products, orders, metrics or conversations exist.
- **Seller dashboard** — real data pending; subscription/payment-details/verification sections are honest pending states.
- **Seller analytics** — metrics not fabricated; chart is a pending placeholder.
- **360 AI** — suggestions are real destinations; no live model, no fabricated responses.
- **Admin dashboard** — access control requires a provisioned admin role and server-side verification (not available).

## Honest known gaps
- **Legal copy** — `/terms` and `/privacy` are **drafts pending owner review**, not legal advice.
- **`sw`/`ar` locales** — registered but not owner-verified; fall back to English. No fake translations.
- **Service worker** — registers only on production; static shell cached; no stale-shell purge mechanism yet beyond version-bump.
- **PNG icons** — SVG icons ship (valid per manifest); PNG fallbacks (maskable 192/512) can be generated from the SVG at build time with a rasterizer.
- **Pricing** — subscription tiers in `lib/constants.ts` are PROPOSED, not approved. Never wire them into customer-facing flows.
- **Playwright e2e** — CI is authoritative (browser downloads are blocked in the Arena sandbox).
- **i18n** — V1 English is complete; other locales fall back. No fabricated copy.
- **No live search engine** — markets show category chips and honest empty states; bespoke FTS comes with the backend.
- **RTL** — Arabic flips direction, but full ICU/normalization coverage is out of V1.

## Out of scope for V1 (by design)
- Multi-shop per seller (V2), real payments, escrow, auctions, native apps, live video.
- Order fulfillment automation, shipping carriers, real-time chat (polling only).
