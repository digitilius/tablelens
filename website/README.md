# Digitilius TableLens — public website

Static marketing and documentation site for [Digitilius TableLens](https://tablelens.digitilius.online), built as an isolated Astro package.

## Prerequisites

From the **repository root**:

```bash
npm ci
npm run build
```

This produces `dist/tablelens.mjs`, which the website consumes locally via `"@digitilius/tablelens": "file:.."`. Application installs use `npm install @digitilius/tablelens` from [npm](https://www.npmjs.com/package/@digitilius/tablelens).

## Development

```bash
cd website
npm ci
npm run dev
```

## Gallery datasets

Committed snapshots live under `public/data/`, copied from `demos/showcase/data/`:

- `f1-drivers.json` — Formula 1 all-time drivers (F1DB, CC BY 4.0)
- `jmix-metrics.json` — Jmix Framework class metrics (Apache-2.0)

The synthetic showcase dataset is intentionally omitted from the website.

## CI (local)

```bash
cd website
npm run ci
```

## Deploy

See [DEPLOY.md](DEPLOY.md). Production target: `https://tablelens.digitilius.online` on VPS `66.45.241.140`.

## License

Same as the library: Apache-2.0.
