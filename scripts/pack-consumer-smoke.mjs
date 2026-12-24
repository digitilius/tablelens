#!/usr/bin/env node
import { execSync } from 'node:child_process'
import { mkdir, writeFile, rm } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join('/tmp', `tablelens-consumer-${Date.now()}`)

await rm(outDir, { recursive: true, force: true })
await mkdir(outDir, { recursive: true })

const tgzName = execSync('npm pack --pack-destination /tmp', { cwd: root, encoding: 'utf8' }).trim()
const packed = join('/tmp', tgzName)
const packedListing = execSync(`tar -tzf ${packed}`, { encoding: 'utf8' })
for (const banned of [
  'demos/',
  'website/',
  'f1-drivers.json',
  'jmix-metrics.json',
  'scripts/build-f1-dataset.mjs',
]) {
  if (packedListing.includes(banned)) {
    throw new Error(`npm pack unexpectedly included ${banned}`)
  }
}

await writeFile(
  join(outDir, 'package.json'),
  JSON.stringify(
    {
      name: 'tablelens-consumer-smoke',
      type: 'module',
      devDependencies: {
        '@digitilius/tablelens': `file:${packed}`,
        typescript: '^5.7.2',
        esbuild: '^0.24.2',
      },
    },
    null,
    2,
  ),
)

await writeFile(
  join(outDir, 'tsconfig.json'),
  JSON.stringify({
    compilerOptions: {
      module: 'ESNext',
      moduleResolution: 'bundler',
      lib: ['ES2022', 'DOM'],
      strict: true,
      noEmit: true,
    },
    include: ['src'],
  }),
)

await mkdir(join(outDir, 'src'), { recursive: true })
await writeFile(
  join(outDir, 'src', 'app.ts'),
  `import { TableLensViewer, validateTableLensData } from '@digitilius/tablelens'
import '@digitilius/tablelens/style.css'

const data = validateTableLensData({
  columns: [
    { id: 'cpu', label: 'CPU', type: 'metric' },
    { id: 'team', label: 'Team', type: 'category' },
  ],
  rows: [
    { id: 'a', label: 'Service A', metrics: { cpu: 42 }, values: { team: 'Core' } },
    { id: 'b', label: 'Service B', metrics: { cpu: 12 }, values: { team: 'Edge' } },
  ],
})

export function mount(el: HTMLElement) {
  return new TableLensViewer({ container: el, data, showToolbar: false })
}
`,
)

await writeFile(
  join(outDir, 'entry.mjs'),
  `import { mount } from './src/app.ts'
const el = document.createElement('div')
document.body.appendChild(el)
mount(el)
`,
)

execSync('npm install --no-audit --no-fund', { cwd: outDir, stdio: 'inherit' })
execSync('npx tsc -p tsconfig.json', { cwd: outDir, stdio: 'inherit' })
execSync(
  'npx esbuild entry.mjs --bundle --format=esm --outfile=dist/bundle.mjs --platform=browser',
  { cwd: outDir, stdio: 'inherit' },
)

console.log('pack-consumer-smoke: ok at', outDir)