# @digitilius/tablelens

**TableLens** is a standalone, framework-free TypeScript/DOM library for focus+context table visualization of metrics at scale. Compact strip rows keep hundreds of entries scannable with readable labels and category values; focal expansion reveals badges, formatted values, and anomaly detail.

## Install

```bash
npm install @digitilius/tablelens
```

Requires Node `>=20.19`. ESM only; zero runtime dependencies.

## Quick start

```ts
import { TableLensViewer, validateTableLensData } from '@digitilius/tablelens'
import '@digitilius/tablelens/style.css'

const data = validateTableLensData({
  columns: [
    { id: 'latency', label: 'Latency', type: 'metric', unit: 'ms' },
    { id: 'team', label: 'Team', type: 'category' },
  ],
  rows: [
    { id: 'a', label: 'API', metrics: { latency: 42 }, values: { team: 'Core' } },
  ],
})

const viewer = new TableLensViewer({
  container: document.getElementById('app')!,
  data,
})
```

## Features

- **Focus + context:** compact rows show 11px labels, muted text/category values, and micro-bars; click or keyboard navigation expands focal rows. Collapse with the `×` button, a second click, or `Escape`. Pass `compactLabels: false` for 8px bar-only strips. Pass `rowActionLabel` to show a focal-row action button.
- **Sort & filter:** column header sort cycles, toolbar search, group/kind filters, anomalies-only. Optional `rangeFilter` adds a dual-handle numeric slider; `showGroupFilter: false` hides the discrete group dropdown. Optional `valueFilters` add categorical dropdowns over `row.values`.
- **Bar scaling:** `scaleMode` of `linear` (default), `clipped` (percentile cap from P95 through P99.99), or `log` (`log1p`). `scaleScope: 'visible'` (default) recalculates bars from the currently filtered rows. Per-column `scale` overrides the viewer mode.
- **Events:** `selectionChange`, `rowActivate`, `focusChange`, `sortChange`, `filterChange`, `rangeFilterChange`, `modeChange`, `scaleChange`.
- **Themes:** `light`, `dark`, `minimal` via `data-tl-theme` and `--tl-*` CSS variables (VS Code webview friendly).
- **Strict CSP:** DOM built with `createElement`/`textContent`; dynamic bar widths via CSSOM only.

## Showcase datasets

The static showcase in `demos/showcase/` ships two real snapshots plus the original synthetic services table:

- **Formula 1 (Drivers)** — all 794 all-time drivers with at least one career race start, ranked by career starts, built from the public [F1DB](https://github.com/f1db/f1db) CSV dump (`v2026.23.0`). Columns include starts, wins, podiums, poles, fastest laps, points, DNFs, win rate, and points per start.
- **Jmix Framework (`jmix-framework/jmix`)** — top 250 main-source Java classes by non-blank LOC, with imports, methods, file size, git commits, recent churn, and distinct authors. Metrics are extracted from a `/tmp` clone of [jmix-framework/jmix](https://github.com/jmix-framework/jmix); the clone is never committed here.

The published npm tarball contains only the library (`dist`, README, LICENSE). Demo datasets stay in the repository for the showcase and GitHub Pages.

Local preview:

```bash
npm run build
npx vite --config vite.demo.config.ts
# or, after a static build:
npm run build:demo
npm run preview:demo
```

Open `?dataset=f1` or `?dataset=jmix` to link a dataset directly. GitHub Pages deploys `demos/showcase` from `main` via `.github/workflows/pages.yml`.

Regenerate the snapshots (network required; Jmix is cloned into `/tmp`):

```bash
npm run datasets:build
```

## Development

```bash
npm ci
npm run ci          # typecheck, build, unit + browser tests, pack smoke
npm run build
npm run build:demo  # self-contained static showcase for GitHub Pages
npx vite --config vite.demo.config.ts
```

## Website

The official project site lives in [`website/`](website/) and is published at [https://tablelens.digitilius.online/](https://tablelens.digitilius.online/). It is a static Astro build and is not included in the npm tarball.

```bash
npm ci && npm run build
cd website
npm ci
npm run dev
```

Deployment notes: [`website/DEPLOY.md`](website/DEPLOY.md).

## License

Apache-2.0 — see [LICENSE](LICENSE).