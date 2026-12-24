#!/usr/bin/env node
/**
 * Build the static Jmix repository metrics dataset from a /tmp clone of
 * https://github.com/jmix-framework/jmix (Apache-2.0).
 *
 * The clone is never written into this repository.
 *
 * Usage:
 *   node scripts/build-jmix-dataset.mjs
 *   JMIX_REPO_DIR=/tmp/jmix-src/jmix node scripts/build-jmix-dataset.mjs
 */
import { execFileSync } from 'node:child_process'
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { round2 } from './lib/csv.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outFile = join(root, 'demos/showcase/data/jmix-metrics.json')
const REPO_URL = 'https://github.com/jmix-framework/jmix.git'
const DEFAULT_CLONE = '/tmp/tablelens-jmix-src'
const ROW_LIMIT = 250
const RECENT_MONTHS = 24

const METHOD_RE =
  /(?:(?:public|protected|private|static|final|native|synchronized|abstract|default|strictfp)\s+)+[\w.<>,\[\]?]+\s+\w+\s*\([^;]*\)\s*(?:throws\s+[\w\s,.<>\[\]]+)?\s*\{/g
const CTOR_RE = /(?:(?:public|protected|private)\s+)+\w+\s*\([^;]*\)\s*(?:throws\s+[\w\s,.<>\[\]]+)?\s*\{/g

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
}

async function ensureClone() {
  if (process.env.JMIX_REPO_DIR) {
    const dir = process.env.JMIX_REPO_DIR
    git(dir, ['rev-parse', 'HEAD'])
    return dir
  }
  const dir = DEFAULT_CLONE
  try {
    git(dir, ['rev-parse', 'HEAD'])
    git(dir, ['fetch', '--prune', 'origin'])
    git(dir, ['checkout', '--force', 'origin/HEAD'])
  } catch {
    execFileSync('git', ['clone', REPO_URL, dir], { stdio: 'inherit' })
  }
  return dir
}

async function walkJava(dir, acc = []) {
  const entries = await readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue
      await walkJava(path, acc)
    } else if (entry.isFile() && entry.name.endsWith('.java') && entry.name !== 'package-info.java') {
      const unix = path.split(sep).join('/')
      if (unix.includes('/src/main/java/')) acc.push(path)
    }
  }
  return acc
}

function moduleOf(relPath) {
  return relPath.split('/')[0] || 'unknown'
}

function packageOf(source) {
  const match = source.match(/^\s*package\s+([\w.]+)\s*;/m)
  return match?.[1] ?? ''
}

function classNameOf(relPath) {
  return relPath.split('/').pop().replace(/\.java$/, '')
}

function analyzeSource(source) {
  const lines = source.split(/\n/)
  let loc = 0
  let imports = 0
  for (const line of lines) {
    if (line.trim()) loc += 1
    if (/^\s*import\s+/.test(line)) imports += 1
  }
  const methods = (source.match(METHOD_RE) ?? []).length + (source.match(CTOR_RE) ?? []).length
  return { loc, imports, methods, lines: lines.length }
}

function collectGitStats(repoDir, snapshotDate) {
  const cutoff = new Date(`${snapshotDate}T00:00:00Z`)
  cutoff.setUTCMonth(cutoff.getUTCMonth() - RECENT_MONTHS)
  const log = git(repoDir, ['log', '--pretty=format:C%x09%an%x09%cI', '--name-only', '--no-renames'])
  const stats = new Map()
  let author = ''
  let date = ''
  for (const line of log.split('\n')) {
    if (!line) continue
    if (line.startsWith('C\t')) {
      const parts = line.split('\t')
      author = parts[1] ?? ''
      date = parts[2] ?? ''
      continue
    }
    const path = line.trim()
    if (!path.endsWith('.java')) continue
    let entry = stats.get(path)
    if (!entry) {
      entry = { commits: 0, recentCommits: 0, authors: new Set() }
      stats.set(path, entry)
    }
    entry.commits += 1
    if (author) entry.authors.add(author)
    if (date && new Date(date) >= cutoff) entry.recentCommits += 1
  }
  return stats
}

function buildAnomalies(metrics) {
  const anomalies = []
  if (metrics.loc >= 800 && metrics.imports >= 25) {
    anomalies.push({
      code: 'OVERSIZED_HIGH_COUPLING',
      detail: 'Large class with many imports',
      observed: metrics.loc,
      threshold: 800,
      severity: 'critical',
      columnId: 'loc',
    })
  }
  if (metrics.recentCommits >= 12) {
    anomalies.push({
      code: 'HIGH_CHURN_HOTSPOT',
      detail: `Touched by ${metrics.recentCommits} commits in the last ${RECENT_MONTHS} months`,
      observed: metrics.recentCommits,
      threshold: 12,
      severity: 'warning',
      columnId: 'recentCommits',
    })
  }
  if (metrics.sizeKb >= 40) {
    anomalies.push({
      code: 'LARGE_FILE',
      detail: 'Source file larger than 40 KB',
      observed: metrics.sizeKb,
      threshold: 40,
      severity: 'warning',
      columnId: 'sizeKb',
    })
  }
  if (metrics.authors >= 8) {
    anomalies.push({
      code: 'MANY_AUTHORS',
      detail: 'High number of distinct git authors',
      observed: metrics.authors,
      threshold: 8,
      severity: 'info',
      columnId: 'authors',
    })
  }
  return anomalies.length ? anomalies : undefined
}

async function main() {
  const snapshotDate = new Date().toISOString().slice(0, 10)
  const repoDir = await ensureClone()
  const commitSha = git(repoDir, ['rev-parse', 'HEAD']).trim()
  const commitDate = git(repoDir, ['log', '-1', '--format=%cI']).trim()
  const files = await walkJava(repoDir)
  const gitStats = collectGitStats(repoDir, snapshotDate)

  const analyzed = []
  for (const abs of files) {
    const rel = relative(repoDir, abs).split(sep).join('/')
    const source = await readFile(abs, 'utf8')
    const info = await stat(abs)
    const parsed = analyzeSource(source)
    const g = gitStats.get(rel) ?? { commits: 0, recentCommits: 0, authors: new Set() }
    analyzed.push({
      rel,
      className: classNameOf(rel),
      module: moduleOf(rel),
      pkg: packageOf(source),
      loc: parsed.loc,
      imports: parsed.imports,
      methods: parsed.methods,
      sizeKb: round2(info.size / 1024),
      commits: g.commits,
      recentCommits: g.recentCommits,
      authors: g.authors.size,
    })
  }

  analyzed.sort((a, b) => b.loc - a.loc || a.rel.localeCompare(b.rel))
  const selected = analyzed.slice(0, ROW_LIMIT)

  const rows = selected.map((item) => {
    const metrics = {
      loc: item.loc,
      imports: item.imports,
      methods: item.methods,
      sizeKb: item.sizeKb,
      commits: item.commits,
      recentCommits: item.recentCommits,
      authors: item.authors,
    }
    const row = {
      id: item.rel.replace(/[^\w.-]+/g, '_'),
      label: item.className,
      group: item.module,
      kind: item.pkg.split('.').slice(0, 3).join('.') || item.module,
      metrics,
      values: {
        package: item.pkg,
        path: item.rel,
      },
      metadata: {
        path: item.rel,
        commitSha,
      },
    }
    const anomalies = buildAnomalies(metrics)
    if (anomalies) row.anomalies = anomalies
    return row
  })

  const dataset = {
    id: 'jmix',
    title: 'Jmix Framework (jmix-framework/jmix)',
    subtitle: `${rows.length} largest main-source Java classes by non-blank LOC`,
    attribution: `Source: jmix-framework/jmix @ ${commitSha.slice(0, 12)} (${commitDate.slice(0, 10)}), snapshot ${snapshotDate}. Apache-2.0.`,
    source: {
      name: 'jmix-framework/jmix',
      url: 'https://github.com/jmix-framework/jmix',
      cloneUrl: REPO_URL,
      commitSha,
      commitDate,
      snapshotDate,
      license: 'Apache-2.0',
      selection: `Top ${ROW_LIMIT} src/main/java classes by non-blank lines of code, excluding package-info.java`,
      recentWindowMonths: RECENT_MONTHS,
    },
    columns: [
      { id: 'loc', label: 'LOC', type: 'metric', accent: '#38bdf8' },
      { id: 'imports', label: 'Imports', type: 'metric', accent: '#a78bfa' },
      { id: 'methods', label: 'Methods', type: 'metric', accent: '#22c55e' },
      { id: 'sizeKb', label: 'Size KB', type: 'metric', unit: 'KB', accent: '#f59e0b' },
      { id: 'commits', label: 'Commits', type: 'metric', accent: '#60a5fa' },
      { id: 'recentCommits', label: 'Recent commits', type: 'metric', accent: '#f87171' },
      { id: 'authors', label: 'Authors', type: 'metric', accent: '#14b8a6' },
      { id: 'package', label: 'Package', type: 'text', width: '180px' },
      { id: 'path', label: 'Path', type: 'text', width: '220px' },
    ],
    rows,
  }

  await mkdir(dirname(outFile), { recursive: true })
  await writeFile(outFile, `${JSON.stringify(dataset, null, 2)}\n`)
  const anomalyRows = rows.filter((r) => r.anomalies?.length).length
  console.log(`Wrote ${outFile}`)
  console.log(`rows=${rows.length} anomalyRows=${anomalyRows} sha=${commitSha}`)
}

await main()
