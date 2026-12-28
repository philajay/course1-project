# UI Reference — blinkit.com (design blueprint for Bazaar)

> Committed design blueprint. Replicate layout/visual language with
> **Bazaar**'s own branding, copy, and assets. No Blinkit logo, wordmark, copy,
> or imagery is copied.
> Blinkit is a quick-commerce storefront; Bazaar borrows its *structure and
> visual system* only.

## Reference
- URL: https://blinkit.com
- Captured: 2026-12-28 — mobile 390×844, desktop 1440×900 (headless Chromium)
- Local captures (gitignored):
  - `.course/design/blinkit-mobile.png` (modal state, 390×844)
  - `.course/design/blinkit-mobile-clean.png` (category grid, 390×844)
  - `.course/design/blinkit-desktop.png` (header + hero + promo tiles, 1440×900)
  - `.course/design/blinkit-desktop-scrolled.png` (category icons + product rail, 1440×900)
- Notes: site shows a location modal and an "app download" modal; we skip those
  and render the underlying storefront directly.

## Layout
- **Header / navigation (desktop):** single white bar ~86px tall, 3 zones:
  brand wordmark left, delivery-time + "Select Location" stack next to it,
  wide pill search bar center (stretches ~60% width), "Login" text link and a
  cart button top-right. No shadow — separated by a thin bottom border.
  On our Bazaar header: wordmark `Bazaar`, delivery promise + location picker,
  search bar, dark-mode toggle, cart stub.
- **Header (mobile):** two rows (~128px): row 1 = delivery promise + account
  icon; row 2 = full-width rounded search input. Brand can sit on row 1 as a
  compact wordmark. No sticky shadow needed.
- **Hero / search placement:** desktop shows a wide rounded promotional banner
  (green gradient photography, headline + "Shop Now" button). Mobile home is
  category-first (no hero above the fold). Bazaar: compact hero banner on
  desktop only; mobile goes straight from header → category chips → products.
- **Category grid:** desktop — 10-column row of square icon tiles with 2-line
  labels underneath (also reused as a horizontal rail); mobile — 4-column grid
  of rounded image tiles + labels. Categories are scannable image tiles.
- **Product rail / cards:** desktop horizontal rails per category with a big
  section heading + green "see all" link; cards ~181×287px in a row with
  horizontal scroll and arrow buttons at the rail ends. Mobile shows the same
  cards in a 2-column grid.
- **Footer:** not visible above the fold (minimal); Bazaar adds a compact
  footer with brand + tagline + "prices in INR".

## Visual system (observed)
- **Primary green:** `#0c831f` (buttons, links, active states) — text/icon green
  `#318616`.
- **Accent yellow:** `#f8cb46` (brand/marketing accent; Bazaar uses it for the
  brand mark + promo highlights, not as primary).
- **Backgrounds:** page `#ffffff`; surfaces `#ffffff`; subtle section tint
  `#f8f8f8`; borders `#e8e8e8` / input border `#cccccc`.
- **Text:** primary `#1f1f1f`, secondary `#666666`, muted `#8a8a8a`.
- **Typography:** "Okra", Helvetica/Arial fallback. Bazaar uses system UI stack
  (`Inter, system-ui, -apple-system, Segoe UI, Helvetica, Arial, sans-serif`).
  - Section heading: ~20–24px / 700 weight / `#1f1f1f`
  - Card title: 13–14px / 500–600, clamped to 2 lines
  - Meta/price: 12–13px / 400–600
- **Spacing / radius / shadows:**
  - Base spacing 4px grid; page horizontal padding 16px mobile, 40–48px desktop
  - Cards: radius `8px`, border `1px solid #e8e8e8`, shadow
    `2px 2px 8px rgba(0,0,0,0.04)`
  - Search input: radius `12px`, height ~41px, 1px border `#cccccc`
  - Buttons ("ADD"/"Shop Now"): radius `8px` (desktop CTA radius `4px`), filled
    green with white text, or outlined green on product cards
  - "MINS" delivery badge: small green icon + uppercase 10–11px 600 label

## Components & states
- **Search input:** leading magnifier icon + placeholder with example query
  (`Search "…"`). Focus: green border ring. Loading: skeleton cards. Empty:
  friendly "no matches" state with a clear-search action. Debounced 300ms.
- **Category chips:** pill/tile buttons; active = green border/filled tint.
- **Product card:** square thumbnail on white/tinted top area, "delivery/stock"
  micro-label, 2-line title, category/unit meta, bottom row = bold price `₹`
  left + outlined green action button right. Hover: slight lift + stronger
  border.
- **Loading:** grey animated skeleton cards/sections.
- **Dark mode (Bazaar addition, not on reference):** dark `#0f1115` page,
  `#1a1d24` cards, green accents retained, persisted in `localStorage`.
- **Responsive:** mobile-first 360–390px (2-col product grid, 4-col category
  grid); ≥1024px (6-col product rail/grid, 10-col category row, wide header
  search).

## Replicate vs adapt
- **Replicate:** header composition (brand + delivery line + wide rounded search
  + cart), green-on-white palette, rounded category icon tiles, sectioned
  product cards with price + green action, 8px radii and 2/2/8 soft shadow,
  green "see all" links, compact delivery/availability badge.
- **Adapt with Bazaar brand/content:** wordmark "Bazaar" (not Blinkit), tagline
  "Everyday essentials, delivered", Bazaar's own promo copy/illustrations,
  categories Electronics / Fashion / Home / Beauty, 30+ Bazaar products with
  own titles/prices/thumbnails, INR `en-IN` formatting, dark mode toggle,
  admin email TBD.
- **Do not copy:** Blinkit logo/wordmark, Okra font, marketing copy, product
  photos, or any third-party trademarks/assets.
