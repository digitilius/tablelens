#!/usr/bin/env node
import { spawn, execSync } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = 4173

try {
  execSync(`fuser -k ${PORT}/tcp 2>/dev/null || true`, { shell: true })
} catch {
  /* ignore */
}

execSync('npm run build', { stdio: 'inherit', cwd: root })

const child = spawn(
  'npx',
  ['vite', '--config', 'vite.demo.config.ts', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'],
  { stdio: 'inherit', cwd: root },
)

async function ready(url, attempts = 120) {
  for (let i = 0; i < attempts; i++) {
    try {
      const r = await fetch(url)
      if (r.ok) return true
    } catch {
      /* retry */
    }
    await sleep(500)
  }
  return false
}

if (!(await ready(`http://127.0.0.1:${PORT}/`))) {
  console.error('showcase demo failed to start')
  process.exit(1)
}

process.on('SIGINT', () => child.kill())
process.on('SIGTERM', () => child.kill())

await new Promise(() => {})