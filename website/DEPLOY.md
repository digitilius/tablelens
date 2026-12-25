# Deploying the Digitilius TableLens public website

This site is a **static** Astro build. It does not run Node on the server. Build on a clean checkout, sync `website/dist/` to the host, and serve it with Nginx (example below).

The library is **open source** under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).

Canonical site URL: **https://tablelens.digitilius.online**

Production host: VPS **`66.45.241.140`**, document root **`/var/www/tablelens.digitilius.online`**, Nginx + Let’s Encrypt HTTPS.

## Prerequisites

- Node.js **22+** and npm
- Git access to the `digitilius/tablelens` repository
- SSH access to `66.45.241.140` with permission to write `/var/www/tablelens.digitilius.online`

## Clean-checkout build

From the repository root:

```bash
npm ci
npm run build
cd website
npm ci
npm run build
npm run preview
```

`npm run preview` serves `website/dist` at `http://127.0.0.1:4321` for local smoke checks.

The website `prebuild` step ensures the parent library is built (`website/scripts/ensure-lib-built.mjs`). Local CI for the site is `cd website && npm run ci` (typecheck, unit tests, production build, Playwright on Chromium).

## Output layout (`website/dist/`)

After `npm run build` inside `website/`:

| Path | Purpose |
|------|---------|
| `index.html`, route folders (`docs/`, `gallery/`, `technology/`, …) | Pre-rendered HTML |
| `_astro/` | Hashed JS/CSS assets (long-cache) |
| `data/` | Gallery dataset JSON (`f1-drivers.json`, `jmix-metrics.json`) |
| `robots.txt`, `sitemap-index.xml`, `sitemap-*.xml` | SEO |
| `favicon.svg`, `brand/tablelens-logo.svg` | Icons |

## Sync to the server

```bash
rsync -avz --delete \
  website/dist/ \
  deploy@66.45.241.140:/var/www/tablelens.digitilius.online/
```

Use `--delete` only when the destination should exactly mirror `dist` (removes stale hashed assets under `_astro/`).

## Nginx

See [`deploy/nginx.example.conf`](deploy/nginx.example.conf):

- `try_files $uri $uri/ =404;` for static routes
- `error_page 404 /404.html;`
- Long immutable caching for `/_astro/*`
- Shorter caching for HTML and `/data/*`
- gzip and baseline security headers
- HTTP → HTTPS redirect
- Let’s Encrypt certificate paths for `tablelens.digitilius.online`

Point `root` at `/var/www/tablelens.digitilius.online` (the synced `dist` folder). Issue or renew certificates with Certbot, for example:

```bash
sudo certbot --nginx -d tablelens.digitilius.online
```

## Cache header strategy

| Content | Suggested `Cache-Control` |
|---------|---------------------------|
| `/_astro/*` | `public, max-age=31536000, immutable` |
| `/data/*.json` | `public, max-age=3600` |
| HTML pages | `public, max-age=300, must-revalidate` |

## Post-deploy smoke checklist

1. **Home** — `https://tablelens.digitilius.online/` loads, the Formula 1 viewer mounts, no console errors.
2. **Docs** — `/docs/getting-started` and `/docs/api` render; copy-code works.
3. **Gallery** — `/gallery/formula-1` and `/gallery/jmix-framework` load dataset JSON.
4. **Playground** — `/playground` mounts a preset and reports validation errors for bad JSON.
5. **404** — unknown path returns the styled 404 page.
6. **SEO** — `https://tablelens.digitilius.online/robots.txt` lists the sitemap; `sitemap-index.xml` opens.
7. **TLS** — HTTP redirects to HTTPS; the Let’s Encrypt certificate matches `tablelens.digitilius.online`.
