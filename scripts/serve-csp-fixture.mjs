#!/usr/bin/env node
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, dirname, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const PORT = Number(process.env.TL_CSP_PORT ?? 4188)
const NONCE = process.env.TL_CSP_NONCE ?? 'tl-test-nonce-abc123'

execSync('npm run build', { cwd: root, stdio: 'inherit' })

const csp = `default-src 'none'; img-src data:; style-src 'self' 'nonce-${NONCE}'; script-src 'self' 'nonce-${NONCE}';`

const mime = {
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <link rel="icon" href="data:," />
  <title>TableLens CSP</title>
  <link rel="stylesheet" href="/style.css" nonce="${NONCE}" />
</head>
<body>
  <div id="root"></div>
  <script type="module" nonce="${NONCE}" src="/app.mjs"></script>
</body>
</html>`

const appJs = `import { TableLensViewer, validateTableLensData } from './tablelens.mjs'

const data = validateTableLensData({
  columns: [
    { id: 'latency', label: 'Latency', type: 'metric', unit: 'ms' },
    { id: 'errors', label: 'Errors', type: 'metric' },
  ],
  rows: [
    { id: 'r1', label: 'Alpha', metrics: { latency: 12, errors: 0 } },
    { id: 'r2', label: 'Beta', metrics: { latency: 18, errors: 1 } },
    { id: 'r3', label: 'Gamma', metrics: { latency: 22, errors: 1 } },
    { id: 'r4', label: 'Delta', metrics: { latency: 27, errors: 2 } },
    { id: 'r5', label: 'Epsilon', metrics: { latency: 31, errors: 2 } },
    { id: 'r6', label: 'Zeta', metrics: { latency: 36, errors: 2 } },
    { id: 'r7', label: 'Eta', metrics: { latency: 41, errors: 3 } },
    { id: 'r8', label: 'Theta', metrics: { latency: 47, errors: 3 } },
    { id: 'r9', label: 'Iota', metrics: { latency: 52, errors: 3 } },
    { id: 'r10', label: 'Kappa', metrics: { latency: 58, errors: 4 } },
    { id: 'r11', label: 'Lambda', metrics: { latency: 63, errors: 4 } },
    { id: 'r12', label: 'Mu', metrics: { latency: 69, errors: 4 } },
    { id: 'r13', label: 'Nu', metrics: { latency: 74, errors: 5 } },
    { id: 'r14', label: 'Xi', metrics: { latency: 80, errors: 5 } },
    { id: 'r15', label: 'Omicron', metrics: { latency: 88, errors: 3 }, anomalies: [{ code: 'ERR_SPIKE', severity: 'warning' }] },
    { id: 'r16', label: 'Outlier', metrics: { latency: 2400, errors: 90 } },
  ],
})

const v = new TableLensViewer({ container: document.getElementById('root'), data })
v.focusRow('r15')
document.body.dataset.ready = '1'
`

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://127.0.0.1:${PORT}`)
    let file
    if (url.pathname === '/') file = { body: html, type: '.html' }
    else if (url.pathname === '/app.mjs') file = { body: appJs, type: '.mjs' }
    else if (url.pathname === '/tablelens.mjs') {
      file = { body: await readFile(join(dist, 'tablelens.mjs')), type: '.mjs' }
    } else if (url.pathname === '/style.css') {
      file = { body: await readFile(join(dist, 'style.css')), type: '.css' }
    } else {
      res.writeHead(404)
      res.end('not found')
      return
    }
    res.writeHead(200, {
      'Content-Type': mime[file.type] ?? 'text/plain',
      'Content-Security-Policy': csp,
    })
    res.end(file.body)
  } catch (e) {
    res.writeHead(500)
    res.end(String(e))
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`csp fixture at http://127.0.0.1:${PORT}/ nonce=${NONCE}`)
})