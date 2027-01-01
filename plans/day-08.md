# Day 08 Plan — Bazaar Time Travel & Undo + GitHub Remotes & Merge Conflicts

> Personalized from `.course/guides/day-08.md` (updated to match the latest
> lecture) + `.course/lectures/day-08.md` using `PROJECT.md`, prior plans
> (`plans/day-02.md`, `plans/day-04.md`), and `design/UI_REFERENCE.md`.
> **Aligned with the latest lecture/guide:** undo tools are `git restore` and
> `git reset --hard` (local only); **no `git revert` drill**. Collaboration is
> branch merges + a real merge conflict (no Pull Requests).
> Guide template values (Tours and Travels, `bali`) are not used.

## Instantiated template values

| Placeholder | Bazaar value |
| --- | --- |
| `{{StoreName}}` | Bazaar |
| `{{EntityLabel}}` / `{{EntityPlural}}` | product / products |
| `{{Categories}}` | Electronics, Fashion, Home, Beauty |
| `{{CurrencyLocale}}` | INR / en-IN (`Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })`) |
| `{{CartLabel}}` | Cart |
| `{{FreeDeliveryThreshold}}` | ₹499 (from Day 06, `FREE_DELIVERY_THRESHOLD = 499`) |
| `{{FlashDealsChannel}}` | `flash-deals` (branch `feature/flash-deals`, preview channel `flash-deals`) |
| `{{GitHubRepoUrl}}` | **TBD** — student's GitHub repo URL |
| `{{Partner}}` | **TBD** — collaborator name / GitHub handle |
| `{{CatalogComponent}}` | `frontend/src/components/ProductGrid.jsx` |
| `{{LowStockThreshold}}` | `5` |
| `{{ReferenceWebsite}}` | https://blinkit.com (see `design/UI_REFERENCE.md`) |

## Current repo state (Day 08 start)

- Branch: `feature/flash-deals` at `f86318a` (Flash Deals countdown banner, preview channel deployed: https://course-1-14415--flash-deals-xtjevwob.web.app, expires 2027-01-07).
- `main` at `b9ff775` (Day 02 + Day 04 + Day 06 free-delivery progress bar).
- `git log --oneline --graph --decorate --all`:
  - `f86318a (feature/flash-deals)` → `b9ff775 (main)` → `8574c84` → `0bb575b`.
- No `origin` remote configured yet; git identity not configured globally (commits so far used `-c user.name="Ajay" -c user.email="ajay@localhost"`).
- Working tree clean; emulator may be running at `http://127.0.0.1:5000`; production at https://course-1-14415.web.app currently shows free-delivery bar only (no Flash Deals).
- Updated local Day 08 guide `.course/guides/day-08.md` has `git revert` removed to match the lecture.

## Goal
1. **Recover safely:** `git restore` uncommitted edits + `git reset --hard` a bad local commit (unpushed only), then merge `feature/flash-deals` into `main` and deploy Hosting.
2. **Collaborate on GitHub:** push `main` to `origin`, add `{{Partner}}`, ship **Sort-by-Price** (`feature/sort-price`) then **Low-Stock Badges** (`feature/stock-badges`), creating and resolving a real merge conflict in `ProductGrid.jsx` while keeping both features, then deploy live.

## Undo mapping

| Situation | Tool | What it does | Safety |
| --- | --- | --- | --- |
| Uncommitted edit to `App.jsx` (scrambled) | `git restore frontend/src/App.jsx` | Discards working-tree changes; history unchanged | Safe anytime |
| Bad local commit (e.g., broken `/api/items`) not pushed | `git reset --hard HEAD~1` | Moves branch/HEAD back and deletes the commit + its changes | **Local-only, before pushing** |
| `HEAD~1` / `HEAD~2` | — | One / two commits back from current commit | — |
| Shared/pushed history | Do not rewrite; coordinate with team | (Lecture drops `git revert`; no revert drill) | — |

Drills:
1. Scramble a few lines in `frontend/src/App.jsx` (uncommitted) → `git status` / `git diff frontend/src/App.jsx` → `git restore frontend/src/App.jsx` → clean status, log unchanged.
2. Break `/api/items` in `backend/server.js`, commit locally (`test: break items endpoint`) → `git reset --hard HEAD~1` → verify `/api/items` works again, clean status, bad commit gone from `git log`.

## Merge Flash Deals plan
- `git switch main` → `git merge feature/flash-deals` (fast-forward expected; no conflicts since `main` has no banner yet) → `cd frontend && npm run build && cd ..` → `npm run stack:check` → `firebase deploy --only hosting` (production gets Flash Deals).
- Verify live: Flash Deals countdown banner on https://course-1-14415.web.app + free-delivery bar still working.

## GitHub remote & collaborator plan
- `git remote -v` → if no `origin`: `git remote add origin {{GitHubRepoUrl}}` → `git push -u origin main`.
- Push `main` first; add `{{Partner}}` as collaborator → partner clones/pulls repo.
- Both partners branch from updated `main`.

## Feature A — Sort-by-Price (Bazaar domain)
- Branch: `feature/sort-price` from `main`.
- UI: Sort dropdown in `ProductGrid.jsx` near catalog heading: options **Default**, **Price: Low to High**, **Price: High to Low**; re-sorts visible products instantly client-side (no reload/network), keeps category pills/search/cart/Flash Deals working; prices formatted INR `en-IN`; Blinkit-style white/green compact select matching `design/UI_REFERENCE.md` (8px radius, brand-line border, green focus).
- Commit `feat: add sort by price dropdown` → `git switch main` → `git merge feature/sort-price` → `npm run stack:check` → `git push origin main`.

## Feature B — Low-Stock Badges + conflict map
- Branch: `feature/stock-badges` from `main` (`git pull origin main` first).
- UI: On `ProductCard` / `ProductGrid.jsx` cards show **“Only X left!”** when `0 < stock <= 5`; no extra badge for higher stock; preserve existing “Out of stock” state. Use amber badge matching existing stock badge styling; Blinkit-style compact card badge.
- Commit `feat: add low-stock badges` (do not push yet).
- Conflict trigger: `git switch feature/stock-badges` → `git fetch origin` → `git merge origin/main` → conflict expected in **`frontend/src/components/ProductGrid.jsx`** where both features edited the grid/heading/card wiring:
  - `HEAD` = low-stock badge code on `feature/stock-badges`
  - `origin/main` = sort-by-price dropdown code from `feature/sort-price`
  - **Resolution:** keep **both** — sort dropdown + low-stock badges + existing search, category pills, cart, Flash Deals banner; resolve markers `<<<<<<<` / `=======` / `>>>>>>>` in VS Code Merge Editor.
- After resolution: `npm run stack:check` → `cd frontend && npm run build && cd ..` → `git add frontend/src/components/ProductGrid.jsx` → commit `merge: resolve sort-price and low-stock badge conflict`.
- Merge into `main`: `git switch main` → `git pull origin main` → `git merge feature/stock-badges` → `git push origin main`.
- Final deploy: `git pull origin main` → build → `firebase deploy --only functions,hosting` (guide says hosting; keep consistent with stack proof) → live site shows all features.

## Data & domain mapping
- **Entity:** Bazaar products (34 in `backend/data/catalog.json`) across Electronics, Fashion, Home, Beauty; no new backend fields required.
- Sort applies to existing API items `{ id, title, price, category, thumbnail, stock }`; low-stock uses `stock` with threshold `5` (existing out-of-stock at `<= 0`).
- Currency `INR / en-IN`; `FREE_DELIVERY_THRESHOLD = 499`, `STANDARD_DELIVERY_FEE = 40`; Flash Deals channel `flash-deals`.
- No catalog/search/cart API changes; existing cart events and cache keys unchanged.

## Design reference mapping (from `design/UI_REFERENCE.md`)
| Element | Bazaar plan |
| --- | --- |
| Sort dropdown | Compact pill/select in catalog header row: white bg, `#e8e8e8` border, 8px radius, green focus ring, 14px text; label “Sort by price” (sr-only or inline) |
| Low-stock badge | Existing card micro-badge at top-left: amber “Only X left!” when `0 < stock <= 5`, green “In stock” above, grey “Out of stock” at 0 — matches Blinkit-style white badge chip with coloured dot |
| Flash Deals banner | Existing green gradient top banner + yellow countdown chip + dismiss × (from branch) |
| Free-delivery bar | Existing cart drawer progress bar + savings breakdown (₹499/₹40) |
| Responsive | Mobile 390×844: dropdown full-width/compact row with pills; desktop 1440×900 inline at right of catalog heading |
Do not copy Blinkit logos/wordmarks/fonts/copy/images.

## Proof checks
1. **Tool explanation (<30s):** `git restore` discards uncommitted edits; `git reset --hard` moves local HEAD back and deletes local commits + changes; unsafe after pushing (no revert drill).
2. **Timed recovery:** scramble `App.jsx`, recover with `git restore` in **<30s**, show clean `git status`.
3. **Reset proof:** bad local backend commit discarded with `git reset --hard HEAD~1`; `/api/items` works; bad commit absent from `git log`.
4. **Merge Flash Deals proof:** `git log --oneline --graph --decorate --all` shows `feature/flash-deals` merged into `main`; live URL shows Flash Deals banner.
5. **Remote proof:** `git remote -v`, pushed `main`, merged feature branches visible in graph.
6. **Conflict proof:** show `git log` with both feature branches merged; walk through conflict markers and how both features were kept in `ProductGrid.jsx`.
7. **Live phone proof (production URL):**
   - Sort Low→High / High→Low changes order instantly.
   - Low-stock badges only when `0 < stock <= 5`; sold-out state preserved.
   - Flash Deals countdown + Free-Delivery progress bar + savings breakdown work; pills/search/cart still work.
   - Only Bazaar products; matches `design/UI_REFERENCE.md`; zero uncaught console errors.
8. `npm run stack:check` passes; no `.firebaserc`, `.env*`, `.course/`, `node_modules/`, or build output committed.

## Acceptance checklist
- [ ] Plan written to `plans/day-08.md` with undo, remote, conflict, domain, design, and proof mapping
- [ ] `git restore` recovered scrambled `App.jsx`; history unchanged
- [ ] Bad local commit discarded with `git reset --hard HEAD~1` (before pushing)
- [ ] Can explain `restore` vs `reset --hard` and `HEAD~1`/`HEAD~2`
- [ ] `feature/flash-deals` merged into `main` and deployed to Hosting
- [ ] GitHub `origin` configured; `main` pushed; `{{Partner}}` added
- [ ] `feature/sort-price` merged into `main` with working sort dropdown
- [ ] `feature/stock-badges` merged with low-stock badges after conflict `git merge origin/main` in `ProductGrid.jsx` resolved keeping both
- [ ] `npm run stack:check` + frontend build pass after resolution
- [ ] Final Hosting deploy; live phone shows Flash Deals + Free-Delivery + sorting + low-stock badges together, no uncaught console errors

## Open inputs needed from you
1. `{{GitHubRepoUrl}}` — GitHub repo URL for `origin` (create/choose repo; private is fine).
2. `{{Partner}}` — collaborator name/GitHub handle.
3. Git identity (`user.name` / `user.email`) to configure locally if commits should not use the temporary `Ajay <ajay@localhost>`.
