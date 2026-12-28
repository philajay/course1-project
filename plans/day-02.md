# Day 02 Plan — Bazaar Vite + React Storefront → Live Express API on Cloud Functions (2nd Gen) + Debounced Search

> Personalized from `.course/guides/day-02.md` + `.course/lectures/day-02.md`
> using `PROJECT.md`. Guide template values (Tours and Travels, `bali`,
> `dummyjson`) are **not** used — see Data & domain mapping.
> Blueprint texts: `design/UI_REFERENCE.md`, `STACK.md`, `stack.json`, `PROJECT.md`.

## Instantiated template values

| Placeholder | Bazaar value |
| --- | --- |
| `{{StoreName}}` | Bazaar |
| `{{Tagline}}` | Everyday essentials, delivered |
| `{{CurrencyLocale}}` | INR / en-IN (format with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })`) |
| `{{EntityLabel}}` / `{{EntityPlural}}` | product / products |
| `{{CatalogSource}}` | local seed JSON — `backend/data/catalog.json` (30+ products) |
| `{{Categories}}` | Electronics, Fashion, Home, Beauty |
| `{{SampleSearchTerm}}` | `headphones` (also test `kurti`, `lamp`, `skincare`) |
| `{{ReferenceWebsite}}` | https://blinkit.com (see `design/UI_REFERENCE.md`) |

### Guide items that do not apply
- **Port existing Day 1 storefront** — no Day 1 storefront exists in this
  project; build fresh in `frontend/`.
- **External API / `dummyjson` recipe** — `PROJECT.md` selects local seed JSON;
  do not call any external catalog API at runtime.
- **Blinkit location modal + app-download modal** — intentional third-party
  growth modals; not replicated. Bazaar renders the storefront directly.

## Goal
Bazaar becomes a modular **Vite + React + Tailwind** storefront backed by a live
**Express API** on **Cloud Functions for Firebase (2nd Gen)** serving 30+ Bazaar
products from local seed JSON, with a 300ms debounced search.

## Ships today
- `frontend/` — Vite + React + Tailwind storefront (builds to `frontend/dist`)
- `backend/server.js` — Express `GET /api/items?q=`
- `backend/data/catalog.json` — 30+ Bazaar products
- `backend/index.js` — `exports.api = onRequest({ maxInstances: 2, memory: "256MiB", minInstances: 0 }, app)`
- `firebase.json` — already has `/api/**` → `api` rewrite + SPA fallback; keep it
- Live Hosting URL backed by live Functions API

## Data & domain mapping
- **Entity label:** product (plural: products).
- **Data source:** local seed JSON `backend/data/catalog.json`, read by
  `backend/server.js` (`fs.readFileSync` once at module load). No runtime
  external API, no network dependency.
- **Catalog size:** 30+ realistic Bazaar products (target 32–36), each with the
  stable API item contract — **exactly** `{ id, title, price, category, thumbnail, stock }`:
  - `id`: number (1..N)
  - `title`: realistic product name, e.g. "Bazaar Wireless Over-Ear Headphones"
  - `price`: number in INR (whole rupees)
  - `category`: one of `Electronics`, `Fashion`, `Home`, `Beauty`
  - `thumbnail`: stable, project-owned image URL (no Blinkit product photos)
  - `stock`: integer (include some `0` to show an "Out of stock" state)
- **Category coverage:** Electronics (~9 items: headphones, earbuds, speaker,
  smartwatch, charger, lamp etc.), Fashion (~8: kurti, t-shirt, sneakers, tote,
  kurta…), Home (~8: table lamp, cushion covers, cookware, storage…),
  Beauty (~8: skincare serum, face wash, moisturiser, lip balm…).
- **Sample search term:** `headphones` must return ≥2 Electronics products.
  Also ensure `kurti` → Fashion, `lamp` → Home/Electronics, `skincare` → Beauty.
- **Search semantics:** case-insensitive substring match over `title` +
  `category` (+ optional `description` kept **outside** the API item contract if
  needed, or just title/category). Empty `q` returns all products.
  Response shape: `{ items, total, query }`.
- **Image / thumbnail strategy:** use stable remote product-style photos that are
  clearly generic (e.g. deterministic `https://picsum.photos/seed/bazaar-<id>/400/400`
  or curated generic Unsplash/Pexels URLs **owned-license/generic**); every
  thumbnail must be product-plausible for its category and never a Blinkit
  asset. Add `loading="lazy"` + a neutral skeleton/placeholder on error.
  (If offline emulator testing is needed, note that remote images need network;
  catalog data itself stays local.)

## Design reference mapping (from `design/UI_REFERENCE.md`)

| Reference (blinkit.com) | Bazaar implementation |
| --- | --- |
| White header: wordmark + delivery line/location + wide rounded search + login/cart | Header with `Bazaar` wordmark, `Everyday essentials, delivered` line, wide rounded search (radius 12px), dark-mode toggle + cart stub |
| Mobile 2-row header: delivery promise row + full-width search | Mobile: row 1 = `Bazaar` + delivery line + dark-mode toggle; row 2 = full-width search input |
| Green `#0c831f` primary / `#318616` text links, yellow `#f8cb46` accent | Same green primary for actions/links, yellow for Bazaar brand mark & promo highlight |
| Desktop hero promo banner + "Shop Now" | Compact Bazaar promo banner (desktop only): "Everyday essentials, delivered" + "Shop products" — own copy, no Blinkit art |
| Rounded category icon tiles (4-col mobile, 10-col desktop) | Category chips/tiles: All, Electronics, Fashion, Home, Beauty with own icons/images; clicking filters via `/api/items?q=` or category param |
| Sectioned product rails with heading + green "see all", cards 181×287, radius 8, border `#e8e8e8`, shadow `2px 2px 8px rgba(0,0,0,.04)` | 2-col mobile / responsive desktop product grid, same card styling: thumbnail, stock/delivery micro-label, 2-line title, category, `₹` price, outlined green ADD-style button (stub, non-functional this day) |
| "MINS" green micro-badge | "In stock" / "Only N left" / "Out of stock" micro-badge driven by `stock` |
| Skeleton loading + empty state | Skeleton cards while loading; empty state "No products match …" + clear search; error state if API fails |
| Font Okra (proprietary), light theme only | System UI font stack; dark mode toggle persisted in `localStorage` (Bazaar addition) |

**Do not copy:** Blinkit logo/wordmark, Okra font, marketing copy, product
photos, location/app-download modals.

## Steps

### 0. Prerequisites (before lab)
1. Confirm Firebase CLI login and target project (`firebase login`, `firebase use --add` if needed; `.firebaserc` is local-only/gitignored).
2. Confirm the Firebase project is on **Blaze** with budget alerts at $5/$10/$20
   (required for Functions deploys).
3. Confirm `PROJECT.md` and `design/UI_REFERENCE.md` are filled (done).
4. Reference site already captured with Playwright (root `playwright` installed,
   Chromium available); screenshots in `.course/design/`.

### 1. Backend — Express API (local seed JSON)
- Create `backend/package.json` (name `bazaar-api`, `engines.node >= 20`,
  deps `express`, `firebase-functions`; scripts: `serve` → `node server.js`).
- Create `backend/data/catalog.json` with 30+ Bazaar products per the mapping
  above (`Electronics`, `Fashion`, `Home`, `Beauty`; include `headphones`,
  `kurti`, `lamp`, `skincare` matches; some `stock: 0`).
- Create `backend/server.js`:
  - Load catalog JSON at startup; map to the exact 6-field contract.
  - `GET /api/items?q=` → filter by `q` (case-insensitive over `title`,
    `category`), return `{ items, total, query }`; empty `q` returns all.
  - Optional static `/api/health` → `{ ok: true }`.
  - `app.use(express.json())`, return 404 JSON for unknown `/api/*`.
  - `module.exports = app`.
- Create `backend/index.js`:
  ```js
  const { onRequest } = require("firebase-functions/v2/https");
  const app = require("./server");
  exports.api = onRequest(
    { maxInstances: 2, memory: "256MiB", minInstances: 0 },
    app
  );
  ```

### 2. Frontend — Vite + React + Tailwind (`frontend/`)
- Scaffold `frontend/package.json` (`react`, `react-dom`; dev: `vite`,
  `@vitejs/plugin-react`, `tailwindcss`, `postcss`, `autoprefixer` — Vite + React +
  Tailwind only, no meta-framework).
- `vite.config.js` (react plugin; dev proxy `/api` → `http://localhost:5001/<project>/us-central1/api`
  or local backend for local dev), Tailwind + PostCSS config, `index.html`
  (title `Bazaar — Everyday essentials, delivered`).
- Components in `frontend/src/`:
  - `Header`: Bazaar wordmark + tagline/delivery line, search input, dark-mode
    toggle, cart stub.
  - `SearchBar`: controlled input; 300ms debounce (`setTimeout`/`clearTimeout`
    in `useEffect`); shows skeleton state on query change.
  - `CategoryTiles`: All / Electronics / Fashion / Home / Beauty chips.
  - `ProductCard`: thumbnail, title, category, INR price, stock badge,
    outlined green action button.
  - `ProductGrid`: 2-col mobile / auto-fill desktop; skeleton grid on load;
    empty + error states.
  - `HeroBanner` (desktop) + compact `Footer`.
- `useDebouncedValue` hook + `useProducts(query)` fetching `GET /api/items?q=...`
  with `AbortController` (cancel superseded requests) and loading/error state.
- Dark mode: Tailwind `darkMode: 'class'`; toggle adds `dark` to `<html>`, reads
  initial value from `localStorage` (`bazaar-theme`), no flash ideally.
- Mobile-first at 360–390px; desktop breakpoints per UI_REFERENCE.md.
- No console errors; images `loading="lazy"` with placeholder fallback.

### 3. `firebase.json`
Already matches the guide (`hosting.public` = `frontend/dist`, `/api/**` →
function `api`, SPA fallback `**` → `/index.html`, `functions.source` =
`backend`, runtime `nodejs20`). Verify only — do not break it.

### 4. Local test
```bash
cd frontend && npm install && npm run build && cd ..
cd backend && npm install && cd ..
firebase emulators:start --only functions,hosting
```
Open the Hosting emulator URL:
- Search `headphones` → skeletons then ≥2 Bazaar Electronics products, thumbnails render.
- Clear search → all 30+ products; category chips filter.
- Toggle dark mode, reload → persisted; resize to 390px and 1440px.
- DevTools Console clean; Network shows **1** request per settled query.

### 5. Deploy
```bash
firebase deploy --only functions,hosting
```
Record live Hosting URL and live
`<hosting-url>/api/items?q=headphones`.

## Proof (keep guide criteria)
1. **Domain relevance:** home shows only Bazaar catalog products across
   Electronics, Fashion, Home, Beauty — no tours, `dummyjson`, or placeholder
   demo data; every card has Bazaar product title/price/category/thumbnail/stock.
2. `GET <live>/api/items?q=headphones` returns clean JSON `{ items, total, query }`
   with each item having exactly `id`, `title`, `price`, `category`, `thumbnail`,
   `stock`, all relevant to Bazaar. Also check `q=kurti`, `q=lamp`, `q=skincare`.
3. Edit an item (e.g. a price in `backend/data/catalog.json` or a title/query rule
   in `backend/server.js`), run `firebase deploy --only functions`, refresh live
   UI → change visible **without rebuilding/touching `frontend/`**.
4. Type `headphones` in live search while watching DevTools → Network: exactly
   **1** `/api/items?q=headphones` call after 300ms pause (not 10 per keystroke).
5. Open live URL on a phone over cellular data: products, thumbnails, skeletons,
   search, category filter, dark mode work; no console errors.
6. **Visual fidelity:** capture local screenshots at 390×844 and 1440×900
   (`.course/design/local-mobile.png`, `.course/design/local-desktop.png`),
   compare side-by-side with blinkit captures; confirm header composition,
   green palette, rounded category tiles, card anatomy/radius/shadow, section
   hierarchy match `design/UI_REFERENCE.md`; Bazaar branding/content only, no
   Blinkit assets.
7. `npm run stack:check` passes after changes and before deploy.

## Acceptance checklist
- [ ] Template instantiated from `PROJECT.md`; plan includes Data & domain mapping and Design reference mapping
- [ ] Reference website analyzed into `design/UI_REFERENCE.md` (Playwright installed — done)
- [ ] Firebase project on **Blaze** with budget alerts at $5/$10/$20
- [ ] `frontend/` Vite + React + Tailwind app builds to `frontend/dist`
- [ ] `backend/server.js` + `backend/index.js` export 2nd-gen Function `api` (maxInstances 2, 256MiB, minInstances 0)
- [ ] `backend/data/catalog.json` has 30+ Bazaar products across the 4 categories
- [ ] `firebase.json` rewrites `/api/**` to `api` and SPA fallback to `/index.html`
- [ ] Live `/api/items?q=headphones` returns relevant Bazaar JSON
- [ ] UI shows thumbnails + loading skeletons + domain-relevant products
- [ ] UI layout/visual fidelity matches `design/UI_REFERENCE.md` on mobile + desktop
- [ ] No third-party logos/trademarks/content copied
- [ ] 300ms debounced search fires 1 API call per settled query
- [ ] Editing backend + redeploying Functions updates live UI without touching `frontend/`
- [ ] Dark mode persists across reloads
- [ ] Live URL loads on a phone over cellular data with no console errors
- [ ] `npm run stack:check` passes

## Execution log (completed)
- Built `backend/` (Express `GET /api/items`, `GET /api/health`, 2nd-gen `api`, 34-item catalog) and `frontend/` (Vite + React + Tailwind, Blinkit-inspired UI, 34 product SVGs in `frontend/public/images/products/`).
- Local test: 34 products, INR `₹2,499`, `headphones`/`lamp` debounce = 1 API call each after 300ms, category filter (Fashion = 9), dark mode persists, 0 console errors; emulator hosting (`:5000`) served UI + API.
- **Runtime change:** Firebase rejected `nodejs20` (decommissioned 2026-10-30); upgraded `firebase.json` / `backend` engines / `stack.json` / `STACK.md` to `nodejs22`.
- Deployed: https://course-1-14415.web.app — live `/api/items?q=headphones` returns clean 6-field JSON; `/api/health` total 34.
- Functions-only redeploy proof: edited price 2499 → 2399 in `backend/data/catalog.json`, `firebase deploy --only functions`, live UI showed `₹2,399` without touching `frontend/`.
- Live Playwright (390×844 + 1440×900): 34 products, 1 debounced call, dark mode persisted, 0 console errors; screenshots `.course/design/live-*.png` vs `.course/design/blinkit-*.png`.
- `npm run stack:check` passes.
- Remaining manual check: open https://course-1-14415.web.app on a real phone over cellular data (mobile viewport verified live).
