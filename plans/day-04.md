# Day 04 Plan — Bazaar Resilient Catalog + Cart Drawer & Live Events

> Personalized from `.course/guides/day-04.md` + `.course/lectures/day-04.md`
> using `PROJECT.md`, `plans/day-02.md`, and `design/UI_REFERENCE.md`.
> **Deployment scope for this run: LOCAL ONLY** (emulators / local build). No
> `firebase deploy`, no live project changes.
> Guide template values (Tours and Travels, `bali`) are not used — see Data &
> domain mapping.

## Instantiated template values

| Placeholder | Bazaar value |
| --- | --- |
| `{{StoreName}}` | Bazaar |
| `{{Tagline}}` | Everyday essentials, delivered |
| `{{CurrencyLocale}}` | INR / en-IN (`Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })`) |
| `{{EntityLabel}}` / `{{EntityPlural}}` | product / products |
| `{{CatalogSource}}` | local seed JSON — `backend/data/catalog.json` (34 products, unchanged) |
| `{{Categories}}` | Electronics, Fashion, Home, Beauty |
| `{{SampleSearchTerm}}` | `headphones` (also `kurti`, `lamp`, `skincare`) |
| `{{CartLabel}}` | Cart |
| `{{CacheKey}}` | `bazaar-catalog-v1` |
| `{{ReferenceWebsite}}` | https://blinkit.com (see `design/UI_REFERENCE.md`) |

### Guide items adapted for local-only run
- **Deploy step (`firebase deploy --only functions,hosting`)** — skipped by request.
  Instead: `npm run build` in `frontend/`, then local emulators
  `firebase emulators:start --only functions,hosting` (or reuse the running local
  emulator) and test at `http://127.0.0.1:5000`.
- **Cloud Functions live logs (proof 6)** — proven locally via the Functions
  emulator log output (structured single-line JSON `cart-events`).
- **Phone over cellular (proof 7)** — not applicable to local-only; verified at
  mobile 390×844 against the local emulator URL.

## Goal
Keep Bazaar's Day 02 catalog working, and add:
1. **Resilience:** 3s request timeout, `localStorage` catalog snapshot rendered
   immediately, simulated failure `?fail=true`, red “Live updates paused” banner
   with Retry, zero uncaught console errors.
2. **Interactivity:** category filter pills (All + 4 categories), slide-out Cart
   drawer with +/− quantities, remove, subtotal in INR, 0ms UI updates, and
   `POST /api/cart-events` structured event logs.

## Data & domain mapping
- **Entity:** product; same 34 Bazaar products across Electronics (9), Fashion
  (9), Home (8), Beauty (8). **No catalog data changes.**
- **API item contract:** unchanged `{ id, title, price, category, thumbnail, stock }`.
  `GET /api/items?q=` still returns `{ items, total, query }`.
- **Failure switch:** `GET /api/items?fail=true` returns HTTP 500
  `{ error: "Simulated API failure", fail: true }` **before** reading the
  catalog; normal `q` behavior unchanged.
- **Cart events:** `POST /api/cart-events` accepts a JSON cart action, validates
  minimally, returns `{ ok: true }` (or `400 { ok: false, error }`). Logs one
  single-line JSON structured object per event:
  `{ type: "cart-event", action, itemId, title, price, quantity, subtotal, timestamp }`
  - `action`: `add | increment | decrement | remove | clear`
  - `itemId`, `title`, `price`, `quantity` (for `clear`: 0 / null-friendly),
    `subtotal` (line total for item actions; 0 for clear), `timestamp` (ISO).
  - Must never crash the function on bad/missing JSON → 400 JSON.
- **Cart contents:** only Bazaar products selected from the catalog; subtotal
  computed from item `price × quantity` and formatted in `INR / en-IN`.
- **Cache key / snapshot:** `localStorage["bazaar-catalog-v1"]` stores
  `{ items, savedAt }` from the last successful `/api/items` response. Offline
  search/category filtering runs over cached items so the UI stays usable.
- **Thumbnails:** unchanged project-owned `/images/products/pN.svg` (served
  from `frontend/dist`; no third-party assets).

## Design reference mapping (from `design/UI_REFERENCE.md`)
| Reference pattern | Bazaar Day 04 implementation |
| --- | --- |
| Green `#0c831f` active pills / “see all” links, white surfaces, 8px radius, soft shadow | Category filter **pills** row (All, Electronics, Fashion, Home, Beauty): rounded-full, active = green fill/white text (or green ring), inactive = white/`#f8f8f8` with border; horizontally scrollable on mobile, wraps on desktop. Replaces the Day 02 icon tiles as the filter control. |
| Header cart control top-right | Header cart button shows live item count badge; visible on **mobile too** (icon + badge) and opens the Cart drawer. |
| Product card anatomy (thumb, title, category, price, green outlined action) | `ADD` button becomes functional (`onAdd`), immediately updates cart count; out-of-stock stays disabled. If item is in cart, show a small `×N` indicator on the button. |
| Slide-over / drawer patterns, white panels, green CTA | Right-side slide-out Cart drawer with dimmed backdrop: header “Cart (N items)” + close ×, scrollable line items (thumbnail, title, category, price, `− qty +` stepper, Remove), sticky footer subtotal + “Checkout” stub (non-functional this day) or “Clear cart”, empty state “Your cart is empty” + “Browse products”. Closes on backdrop click / Esc. Own copy, no Blinkit assets. |
| Loading/empty/error states | Red “Live updates paused” banner with Retry button under the header; cached products stay visible; if no cache, existing friendly retry state. |
| Mobile-first 360–390px, desktop 1440px | Drawer full-width (max-w-md) on mobile; pills scroll horizontally; grid/card layout unchanged. |

**Do not copy:** Blinkit logo/wordmark, Okra font, copy, product imagery.

## Resilience mapping
| Failure | Detection | UX |
| --- | --- | --- |
| Slow/hung API | `AbortController` **3s** timeout | Abort → treat as failure; keep cached items; show red banner + Retry |
| Offline / network error | `fetch` rejects | Same as above; cached items remain; search/category filter cached list locally |
| Server 500 (`?fail=true` or real) | `!response.ok` | Same as above; no uncaught errors |
| No cache + failure | failure and empty cache | Friendly error state with Retry button (existing error panel, reworded) |
| Recovery | Retry click (or next successful fetch) | Banner clears, cache refreshes, live data shown |
| Cart event POST failure | `fetch` rejects / non-OK | Caught + ignored (optional `console.warn`, never `console.error`/uncaught); cart UI unaffected |

**Cache-first load flow:** parse `localStorage["bazaar-catalog-v1"]` synchronously
on mount → if present, render items immediately (no skeleton) → start network
fetch with 3s timeout → on success replace items + update cache + clear banner →
on failure keep cached items + show banner. For `?fail=true` locally, call the
API with `fail=true` (e.g. frontend reads `?fail=true` from its own URL and
forwards it to `/api/items`, enabling the proof without code edits).
Empty cache + pending fetch still shows the existing skeleton.

## Files that will change
- **`backend/server.js`** — add `fail=true` branch (before catalog read); add
  `POST /api/cart-events` with minimal validation + structured log; keep
  `GET /api/items?q=` and `/api/health` intact. (`backend/index.js`,
  `backend/data/catalog.json`, `firebase.json` unchanged.)
- **`frontend/src/App.jsx`** — cache-first catalog state, 3s timeout + failure
  flag, cart state (items, add/increment/decrement/remove/clear), cart events
  posting, banner + retry wiring, drawer open/close state.
- **`frontend/src/lib.js`** — `CACHE_KEY`, read/write cache helpers, cart
  event payload helper, `formatINR` reuse.
- **`frontend/src/components/CategoryTiles.jsx` → `CategoryPills.jsx`** —
  convert category filter to pills (All + categories), keep emoji/labels.
- **New `frontend/src/components/CartDrawer.jsx`** — slide-out drawer with
  line items, steppers, remove, clear, subtotal, empty state, a11y labels.
- **New `frontend/src/components/OfflineBanner.jsx`** — red “Live updates
  paused” banner + Retry.
- **`frontend/src/components/Header.jsx`** — cart button wired to drawer with
  live count, visible on mobile.
- **`frontend/src/components/ProductCard.jsx`** — functional ADD button +
  in-cart quantity indicator.
- **`frontend/src/components/ProductGrid.jsx`** — heading/state tweaks for
  banner-driven empty/cached modes if needed.
- **`plans/day-04.md`, `PROJECT.md`, `.course/progress.json`** — docs/progress.
- **No changes:** `backend/data/catalog.json`, `backend/index.js`,
  `firebase.json`, `stack.json`, `STACK.md`, root configs.
- **No deploy:** no `firebase deploy`; no changes to the live site
  `https://course-1-14415.web.app`.

## Steps (local only)
1. Update `backend/server.js` (`fail=true` + `POST /api/cart-events`).
2. Update `frontend/` as listed above (cache, timeout, banner, pills, cart
   drawer, cart events). Rebuild `frontend/dist`.
3. Test locally:
   - `cd frontend && npm run build`
   - `firebase emulators:start --only functions,hosting` (reuse running
     emulator on `127.0.0.1:5000` if available)
   - Verify at `http://127.0.0.1:5000`:
     - normal load: 34 Bazaar products, skeletons, search + debounce still 1 call
     - `http://127.0.0.1:5000/?fail=true` (or DevTools Offline): cached items
       render immediately + red “Live updates paused” + Retry; Retry recovers
       after failure is removed
     - `/api/items?fail=true` → HTTP 500 JSON
     - category pills filter (Fashion = 9, etc.)
     - add to cart → drawer opens with items; +/−/remove/clear update totals
       instantly; subtotal in `₹`; empty state works
     - every cart action POSTs `/api/cart-events`; structured JSON appears in
       emulator logs
     - mobile 390×844 + desktop 1440×900 screenshots, 0 console errors
4. Update `plans/day-04.md` execution log + `.course/progress.json`.
5. Do **not** run `firebase deploy`.

## Proof checks (adapted to local)
1. **Domain relevance:** emulator home shows only Bazaar products across
   Electronics, Fashion, Home, Beauty; no unrelated demo data.
2. **Category pills:** click each pill → only that category shown; All restores
   34; works live at 0ms via client filter.
3. **Cart:** add 2 products → drawer shows items + INR subtotal; +/−/remove/clear
   update line totals and subtotal immediately (0ms, no network wait).
4. **Offline fallback:** load once to populate cache; set DevTools Offline and
   reload → cached items render in **<15ms** with red “Live updates paused” +
   Retry and **0 uncaught console errors**. (Measure with Playwright performance
   timing / screenshot.)
5. **`fail=true`:** `GET http://127.0.0.1:5000/api/items?fail=true` → HTTP 500
   JSON; local site with `?fail=true` shows cached items + banner; Retry after
   clearing failure recovers and clears banner.
6. **Cart events logs:** emulator Functions logs show one structured single-line
   JSON per cart action (`add`, `increment`, `decrement`, `remove`, `clear`).
7. **Visual fidelity:** local mobile + desktop screenshots vs
   `.course/design/blinkit-*.png` and `design/UI_REFERENCE.md`: pill styling,
   drawer layout, card anatomy, green palette; Bazaar-owned branding/content.
8. **Regression:** search still debounced 300ms / 1 API call; dark mode still
   persists; `npm run stack:check` passes.

## Acceptance checklist
- [ ] Plan includes domain + design + resilience mapping
- [ ] Domain-relevant products throughout UI/API/cart
- [ ] UI matches `design/UI_REFERENCE.md` on mobile + desktop
- [ ] `GET /api/items?fail=true` returns 500 JSON
- [ ] 3s timeout + localStorage snapshot cache (`bazaar-catalog-v1`) render cached items immediately
- [ ] Offline / timeout / 500 shows cached items + red “Live updates paused” Retry banner, 0 uncaught console errors
- [ ] Retry recovers when network/API returns
- [ ] Category filter pills (All + 4) filter correctly
- [ ] Cart drawer supports add, +/−, remove, clear, subtotal, empty state at 0ms
- [ ] Every cart action posts `POST /api/cart-events`
- [ ] Local emulator logs show structured JSON cart events
- [ ] **No `firebase deploy` performed (local only)**

## Execution log (completed — local only, no deploy)
- Backend `backend/server.js`: added `?fail=true` → 500 JSON before catalog read; added `POST /api/cart-events` with validation (400 JSON for invalid action/fields), structured single-line JSON logs (`add`, `increment`, `decrement`, `remove`, `clear`), JSON parse error handler → 400 JSON. `GET /api/items?q=` and `/api/health` unchanged.
- Frontend: `lib.js` cache/event helpers (`localStorage["bazaar-catalog-v1"]`), `App.jsx` cache-first load + 3s AbortController timeout + red “Live updates paused” Retry banner + cart state/events, new `CategoryPills.jsx`, `CartDrawer.jsx`, `OfflineBanner.jsx`, updated `Header.jsx` (mobile cart button + live count), `ProductCard.jsx` (functional ADD + in-cart count), `ProductGrid.jsx`; removed `CategoryTiles.jsx`.
- Local build: `frontend/dist` rebuilt; `npm run stack:check` PASS.
- Local emulator (`http://127.0.0.1:5000`) tests via Playwright:
  - Normal: 34 products, 5 pills (All + 4), search `headphones` = 1 API call.
  - Pills: Fashion = 9 (all Fashion), All = 34.
  - Cart: add Headphones (₹2,399) + Earbuds (₹1,499) → drawer rows 2, subtotal ₹3,898; `+` → qty 2, subtotal ₹6,297; `−` → ₹3,898; remove → ₹2,399; clear → “Your cart is empty”; events logged for `add, add, increment, decrement, remove, clear`; subtotal/quantities update synchronously on click.
  - Offline (API blocked): cached 34 products visible **8ms before** the API fetch; red banner `rgb(254,242,242)` with Retry; cached search `kurti` works offline; Retry recovers and clears banner; 0 uncaught page errors (only browser network-failure resource logs).
  - `?fail=true`: live API returns HTTP 500 JSON; site shows 34 cached products + banner; empty-cache failure shows “Can't reach Bazaar right now” + Retry with 0 page errors.
  - Cart event logs verified via local server: structured JSON for all 5 actions; invalid action → 400 JSON. (Emulator's own body-parser returns HTML 400 for malformed JSON before reaching Express; valid-JSON invalid payloads return JSON 400.)
  - Screenshots: `.course/design/day04-mobile.png`, `day04-mobile-cart.png`, `day04-mobile-offline.png`, `day04-desktop.png`, `day04-desktop-fail.png`.
- Not performed: `firebase deploy` (local-only request); live site unchanged; real phone/cellular not tested.
