# Project

## Identity
- Store name: Bazaar
- Tagline: Everyday essentials, delivered
- Currency/locale: INR / en-IN
- Catalog focus: Online retail — everyday consumer products
- Catalog entity: product
- Catalog data source: local seed JSON (`backend/data/catalog.json`)
- Categories: Electronics, Fashion, Home, Beauty
- Sample search terms: headphones, kurti, lamp, skincare
- Reference website: https://blinkit.com
- Admin email: TBD

## Decisions
- Day 02: Bazaar is an online retail storefront using local seed JSON (30+ realistic
  products across Electronics, Fashion, Home, Beauty) served by a 2nd-gen Cloud
  Function `api`.
- Day 02: UI layout/visual system is modeled on blinkit.com (quick-commerce grid,
  sticky search header, category chips, compact product cards) with Bazaar's own
  branding, copy, and imagery. No Blinkit logos/trademarks/copy/assets are copied.
- Dark mode toggle persisted in localStorage; search debounced 300ms.

## Day notes
- Day 02: Start from scratch (no Day 1 storefront present); build Vite + React +
  Tailwind in `frontend/` and Express API in `backend/`.
- Day 02: Cloud Functions runtime moved from nodejs20 to nodejs22 (Node 20
  decommissioned on Firebase on 2026-10-30); `STACK.md` and `stack.json` updated
  to Node.js 22+ / nodejs22 to stay consistent.
- Day 04: Local-only resilience + cart work (no deploy): catalog cached in
  `localStorage["bazaar-catalog-v1"]` (full catalog from empty-query responses),
  3s fetch timeout, red "Live updates paused" banner + Retry, `?fail=true`
  simulated 500, category pills, slide-out Cart drawer, `POST /api/cart-events`
  structured JSON logs.
