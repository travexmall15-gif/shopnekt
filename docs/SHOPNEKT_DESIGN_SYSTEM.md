# ShopNekt V1 — Design System

| Field | Value |
|---|---|
| Product | ShopNekt (QNEX360) |
| Author | Lead Software Architect (ARENA AI) |
| Status | **DRAFT (Revision 2) — pending owner approval** |
| Version | 2.0 |
| Companion docs | `SHOPNEKT_PRD.md`, `SHOPNEKT_TAD.md` |

> **Hard rules (from owner):** Official logo is **Concept 3 (flowing S-shaped symbol)**; primary gradient `#E6007A → #6A0DAD`; white symbol on purple icon background; white/light interface; **Inter** typography; **no emoji characters anywhere in the UI**; **no dark-blue primary buttons**; splash screen minimalist.

---

## 1. Brand Identity

- **Logo:** Concept 3 — a flowing "S" mark. Two uses:
  - **Icon:** purple (`#6A0DAD`) rounded-square background with **white** S-symbol centered.
  - **Wordmark:** "ShopNekt" in Inter (used in headers/footers, **not** on the splash).
- **Splash:** pure white background; small centered S-symbol (icon, no wordmark); **two animated loading dots** beneath the symbol; small `qnex360` text at the bottom. No other elements.
- **Brand parent:** `qnex360` wordmark appears only on splash/footer as the owning company.

## 2. Color Tokens

```
--brand-pink:    #E6007A
--brand-purple:  #6A0DAD
--brand-gradient: linear-gradient(135deg, #E6007A 0%, #6A0DAD 100%)

--bg:            #FFFFFF
--bg-subtle:     #F7F7FB
--surface:       #FFFFFF
--border:        #E6E6EF
--text:          #1A1A24
--text-muted:    #6B6B7B
--success:       #1FA971
--warning:       #E0A100
--danger:        #D7263D

--focus-ring:    #E6007A
```
- **Primary actions:** gradient fill (pink→purple) with white text. **Never dark-blue.**
- **Secondary:** white surface + purple border + purple text.
- **Disabled:** 40% opacity, no gradient.

## 3. Typography

- **Family:** Inter (variable), loaded via `next/font` (self-hosted, no layout shift).
- **Scale:** Display 32/28, H1 24, H2 20, H3 18, Body 16, Small 14, Caption 12. Line-height 1.5 body / 1.2 headings.
- **Weight:** 400 body, 600 headings, 700 emphasis.
- **Numerals:** tabular figures for prices/quantities.

## 4. Spacing, Radius, Elevation

- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 (4px base).
- Radius: `--r-sm 8`, `--r-md 12`, `--r-lg 16`, `--r-pill 999`.
- Shadow: card `0 1px 3px rgba(20,20,40,.08)`; elevated `0 8px 24px rgba(20,20,40,.12)`.
- Max content width: 1200px; comfortable gutters ≥16px.

## 5. Iconography & Imagery

- **No emoji.** Use a consistent **line-icon set** (e.g., Lucide/Phosphor) for UI glyphs.
- Product/store imagery: rounded corners, lazy-loaded, CDN-optimized.
- Brand/store logos: constrained aspect, centered, on neutral surface.

## 6. Core Components

| Component | Spec |
|---|---|
| Button (primary) | gradient bg, white text, radius pill/md, height 48 (mobile), hover lighten, focus ring |
| Button (secondary) | white bg, purple border+text |
| Button (ghost) | transparent, text only |
| Input / Select | white, 1px border, radius md, focus → purple ring, error → danger border + message |
| Card | white surface, radius lg, subtle shadow, padding 16 |
| Chip / Tag | pill, subtle bg, used for categories/filters |
| Bottom Nav (mobile) | fixed, 6 items (Home, Vybe, Market, Flash Deals, Group Buy, Messages), active = gradient icon |
| Top Bar (all viewports) | logo + search + notification bell (unread badge) + menu (drawer) |
| Carousel (Brand Showcase) | horizontal auto-scroll + manual swipe, snap, pause on hover |
| Modal/Sheet | bottom sheet on mobile, centered on desktop |
| Toast | top/bottom, success/error/info |
| Empty State | icon + message + action |
| Rating | star (SVG, not emoji) |
| Badge | "Active"/"Pending"/"Sold out" status pills |
| Unread Badge | small red/product dot on bell/messages, count from backend |
| Progress Bar | group-buy people progress (current / target) |
| Skeleton/Loading | shimmer blocks/lists, never emoji |
| Skeleton List/Grid | placeholder rows/cards for infinite-scroll pages |
| Load-More / Trigger | invisible trigger card that fetches next batch (cursor) |
| Pull-to-Refresh | mobile indicator + spinner, refresh feed only |
| Spinner (lightweight) | small brand-color spinner, not emoji |
| Restore Position | back-navigation preserves scroll position (history state) |

## 7. Responsive Rules

- **Mobile-first.** Breakpoints: `sm 640`, `md 768`, `lg 1024`, `xl 1200`.
- Mobile: bottom navigation (6 items), single-column, bottom sheets. **No full-page reloads; preserve navigation state.**
- Tablet: 2-col grids, side filters collapse.
- Desktop: top bar + sidebar filters, multi-column product grids (3–4).
- Touch targets ≥ 44px. Fluid type via `clamp()` for display sizes.

## 8. Localization & RTL

- All user-facing strings via i18n keys (no hardcoded text in components).
- **Arabic (`ar`):** `direction: rtl`; layout flips (nav, grids, carousels). Logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`) used throughout.
- Numbers/prices follow locale formatting (`Intl.NumberFormat`).
- Date/time localized.
- **Never fabricate translations:** missing key → fall back to default (en) string, log for completion.

## 9. Accessibility

- WCAG 2.1 AA target. Contrast ≥ 4.5:1 for text.
- Keyboard navigable; visible focus rings (brand pink).
- Semantic HTML; ARIA where needed; alt text for all imagery.
- Reduced-motion respected (disable dot animation / carousel auto-scroll).
- Forms: labels, errors, aria-invalid.

## 10. Theming & Dark Mode

- V1 ships **light theme** (white/light interface per brand). Dark mode is **out of scope for V1** (note in Decision Log) unless owner confirms.
- Tokens defined as CSS variables to allow future theming without component rewrites.

## 11. Motion

- Restrained. Transitions 150–250ms ease.
- Splash dots: gentle pulse/translate loop.
- Carousel: smooth scroll-snap, 5s auto-advance (pause on interaction/hover/reduced-motion).
- No emoji-based loading indicators.

## 12. Performance & Social Feed Patterns (Revision 2)
- **Initial loading:** prioritize above-the-fold; skeleton placeholders; no full-marketplace load at startup.
- **Infinite scroll:** cursor-based pagination; stable dedupe; preserve position on back navigation; graceful fallback.
- **Prefetching:** preload next batch; prefetch likely next destinations; avoid excessive requests.
- **Images:** responsive `srcset`/`sizes`; lazy-load below fold.
- **Pull-to-refresh** on mobile where appropriate; feed refresh without full-page reload.
- **Navigation:** smooth between Home/Vybe/Market/Flash Deals/Group Buy; no full-page reloads; preserve nav state.
- **Performance budgets** (see TAD §18): LCP < 2.5s, INP < 200ms, CLS < 0.1; Core Web Vitals monitored.
- **Guardrails:** no speed-vs-security/correctness/accessibility tradeoffs; reduced-motion preserved; never a non-functional empty screen.

## 13. Assets & Tokens Delivery

- Design tokens published as `tailwind.config` theme extension + CSS variables in `globals.css`.
- Logo/SVG assets stored in `public/brand/` (icon, wordmark, splash) — committed, version-controlled.
- Component library implemented in `components/ui/*` following these specs.

*End of Design System.*
