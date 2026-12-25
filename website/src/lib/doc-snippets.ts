export const VSCODE_CSP_SNIPPET = `<!-- VS Code webview: allow the bundled script and stylesheet; forbid inline script. -->
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'none'; img-src \${webview.cspSource} https:; style-src \${webview.cspSource}; script-src \${webview.cspSource};"
/>
<link rel="stylesheet" href="\${styleUri}" />
<div id="app"></div>
<script src="\${scriptUri}"></script>`

export const THEME_SNIPPET = `const viewer = new TableLensViewer({
  container,
  data,
  theme: 'dark',
  mode: 'compact',
})

viewer.setTheme('minimal')
viewer.setMode('expanded')
viewer.setScaleMode('clipped')`

export const FILTER_SNIPPET = `viewer.setFilter({
  query: 'hamilton',
  anomaliesOnly: true,
})
viewer.setSort({ columnId: 'wins', direction: 'desc' })
viewer.focusRow('lewis-hamilton')`

export const LOAD_JSON_SNIPPET = `const res = await fetch('/data/f1-drivers.json')
const file = await res.json()
const data = validateTableLensData({ columns: file.columns, rows: file.rows })
const viewer = new TableLensViewer({ container, data, theme: 'light' })`
