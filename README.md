# @digitilius/tablelens

**TableLens** is a standalone, framework-free TypeScript/DOM library for focus+context table visualization of metrics at scale. Compact 18px bar-rows keep hundreds of entries scannable with inline labels and category values; focal expansion reveals badges, formatted values, and anomaly detail.

[Website (EN)](https://tablelens.digitilius.online/) · [Сайт (RU)](https://tablelens.digitilius.online/ru/) · [npm](https://www.npmjs.com/package/@digitilius/tablelens) · [Apache-2.0](https://github.com/digitilius/tablelens/blob/main/LICENSE)

[![npm](https://img.shields.io/npm/v/@digitilius/tablelens.svg)](https://www.npmjs.com/package/@digitilius/tablelens)
[![license](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](https://github.com/digitilius/tablelens/blob/main/LICENSE)

## Why TableLens

A normal table is good at showing exact numbers. It is a poor way to scan hundreds of rows that each carry several numeric metrics. You lose the shape of the ranking, the way columns move together, and the rows that sit far from the rest.

TableLens keeps each row as a thin 18px strip with a name and small bars for the metrics. You can scroll a long list and still see which values are large, small, or out of line. When one row matters, you expand it in place and read the formatted numbers, while the neighboring rows stay visible.

That is useful for code and repository metrics, service or infrastructure metrics, sports statistics, and similar tables. It is a poor fit when you need to edit cells, run spreadsheet formulas, or study one or two variables as a chart.

Compact rows are denser than a normal table, but hundreds of rows still do not fit on one screen. You scroll; each screenful simply holds more of the ranking.

Fuller explanation, with walkthroughs of the Formula 1 and Jmix showcase datasets: [Why TableLens](https://tablelens.digitilius.online/docs/why/) ([Russian](https://tablelens.digitilius.online/ru/docs/why/)).

## Install

```bash
npm install @digitilius/tablelens
```

Requires Node `>=20.19`. ESM only; zero runtime dependencies. The production build is `42.43 kB` JS (`~10.5 kB` gzip) plus `11.09 kB` CSS (`~2.7 kB` gzip). Package page: [https://www.npmjs.com/package/@digitilius/tablelens](https://www.npmjs.com/package/@digitilius/tablelens).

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

- **Focus + context:** 18px compact bar-rows show inline labels, muted text/category values, and micro-bars. Click or keyboard navigation expands focal rows. Collapse with the `×` button, a second click, or `Escape`. Pass `compactLabels: false` for 8px bar-only strips. Pass `rowActionLabel` to show a focal-row action button.
- **Sort & filter:** column header sort cycles, toolbar search, group/kind filters, anomalies-only. Optional `rangeFilter` adds a dual-handle numeric slider; `showGroupFilter: false` hides the discrete group dropdown. Optional `valueFilters` add categorical dropdowns over `row.values`.
- **Bar scaling:** `scaleMode` of `linear` (default), `clipped` (percentile cap from P95 through P99.99 via `clipPercentile`), or `log` (`log1p`). `scaleScope: 'visible'` (default) recalculates bars from the currently filtered rows. Per-column `scale` overrides the viewer mode. Values above the clip cap render with an overflow hatch.
- **Labels:** pass `labels` to override toolbar, filter, collapse, and empty-state strings for i18n.
- **Events:** `selectionChange`, `rowActivate`, `focusChange`, `sortChange`, `filterChange`, `rangeFilterChange`, `modeChange`, `scaleChange`.
- **Themes:** `light`, `dark`, `minimal` via `data-tl-theme` and `--tl-*` CSS variables (VS Code webview friendly).
- **Strict CSP:** DOM built with `createElement`/`textContent`; dynamic bar widths via CSSOM only.

Full API reference: [https://tablelens.digitilius.online/docs/api/](https://tablelens.digitilius.online/docs/api/).

## Showcase datasets

The static showcase in `demos/showcase/` ships two real snapshots plus the original synthetic services table:

- **Formula 1 (Drivers)** — all 794 all-time drivers with at least one career race start, ranked by career starts, built from the public [F1DB](https://github.com/f1db/f1db) CSV dump (`v2026.23.0`). Columns include starts, wins, podiums, poles, fastest laps, points, DNFs, win rate, and points per start.
- **Jmix Framework (`jmix-framework/jmix`)** — top 250 main-source Java classes by non-blank LOC, with imports, methods, file size, git commits, recent churn, and distinct authors. Metrics are extracted from a `/tmp` clone of [jmix-framework/jmix](https://github.com/jmix-framework/jmix); the clone is never committed here.

The published npm tarball contains the library (`dist`, `README.md`, `LICENSE`, `CHANGELOG.md`). Demo datasets stay in the repository for the showcase and GitHub Pages.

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

The official project site lives in [`website/`](https://github.com/digitilius/tablelens/tree/main/website) and is published at [https://tablelens.digitilius.online/](https://tablelens.digitilius.online/) ([Russian](https://tablelens.digitilius.online/ru/)). It is a static Astro build and is not included in the npm tarball.

```bash
npm ci && npm run build
cd website
npm ci
npm run dev
```

Deployment notes: [`website/DEPLOY.md`](https://github.com/digitilius/tablelens/blob/main/website/DEPLOY.md).

## Changelog

See [CHANGELOG.md](https://github.com/digitilius/tablelens/blob/main/CHANGELOG.md).

## License

Apache-2.0 — see [LICENSE](https://github.com/digitilius/tablelens/blob/main/LICENSE).
