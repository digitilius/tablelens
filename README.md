# @digitilius/tablelens

**TableLens** is a standalone, framework-free TypeScript/DOM library for focus+context table visualization of metrics at scale. Compact strip rows keep hundreds of entries scannable; focal expansion reveals labels, badges, formatted values, and anomaly detail.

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

- **Focus + context:** compact horizontal bar rows; click or keyboard navigation expands focal rows.
- **Sort & filter:** column header sort cycles, toolbar search, group/kind filters, anomalies-only.
- **Events:** `selectionChange`, `rowActivate`, `focusChange`, `sortChange`, `filterChange`, `modeChange`.
- **Themes:** `light`, `dark`, `minimal` via `data-tl-theme` and `--tl-*` CSS variables (VS Code webview friendly).
- **Strict CSP:** DOM built with `createElement`/`textContent`; dynamic bar widths via CSSOM only.

## Development

```bash
npm ci
npm run ci          # typecheck, build, unit + browser tests, pack smoke
npm run build
npx vite demos/showcase
```

## License

Apache-2.0 — see [LICENSE](LICENSE).