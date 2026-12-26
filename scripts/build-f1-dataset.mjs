#!/usr/bin/env node
/**
 * Build the static Formula 1 all-time drivers dataset from the public F1DB CSV dump.
 *
 * Source: https://github.com/f1db/f1db (CC BY 4.0)
 * Default pin: v2026.23.0 (2026 Abu Dhabi Grand Prix)
 *
 * Usage:
 *   node scripts/build-f1-dataset.mjs
 *   F1DB_RELEASE=v2026.23.0 node scripts/build-f1-dataset.mjs
 */
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseCsv, toNumber, round2 } from './lib/csv.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outFiles = [
  join(root, 'demos/showcase/data/f1-drivers.json'),
  join(root, 'website/public/data/f1-drivers.json'),
]
const F1DB_RELEASE = process.env.F1DB_RELEASE ?? 'v2026.23.0'
const SOURCE_URL = `https://github.com/f1db/f1db/releases/download/${F1DB_RELEASE}/f1db-csv.zip`
const RELEASE_PAGE = `https://github.com/f1db/f1db/releases/tag/${F1DB_RELEASE}`
const NON_START = new Set(['DNQ', 'DNS', 'DNPQ', 'DNP'])
/** Rate anomalies need a career long enough that a 1–5 start sample is not treated as a signal. */
const RATE_ANOMALY_MIN_STARTS = 10

const workDir = join('/tmp', `tablelens-f1db-${F1DB_RELEASE}`)
const zipPath = join(workDir, 'f1db-csv.zip')
const csvDir = join(workDir, 'csv')

function decadeOf(year) {
  return `${Math.floor(year / 10) * 10}s`
}

function primaryConstructor(counts, names) {
  let bestId = ''
  let bestCount = -1
  for (const [id, count] of counts) {
    if (count > bestCount || (count === bestCount && id < bestId)) {
      bestId = id
      bestCount = count
    }
  }
  return names.get(bestId) ?? bestId
}

function buildAnomalies(row) {
  const anomalies = []
  const { wins, podiums, starts, dnfs, winRate, dnfRate } = row.metrics

  if (wins === 0 && podiums >= 8) {
    anomalies.push({
      code: 'PODIUMS_WITHOUT_WINS',
      detail: 'Career podiums with zero wins',
      observed: podiums,
      threshold: 8,
      severity: 'warning',
      columnId: 'podiums',
    })
  }
  if (podiums === 0 && starts >= 80) {
    anomalies.push({
      code: 'STARTS_WITHOUT_PODIUMS',
      detail: 'High career starts with zero podiums',
      observed: starts,
      threshold: 80,
      severity: 'warning',
      columnId: 'starts',
    })
  }
  if (starts >= Math.max(RATE_ANOMALY_MIN_STARTS, 20) && winRate >= 25) {
    anomalies.push({
      code: 'EXTRAORDINARY_WIN_RATE',
      detail: 'Career win rate at or above 25%',
      observed: winRate,
      threshold: 25,
      severity: 'info',
      columnId: 'winRate',
    })
  }
  if (starts >= Math.max(RATE_ANOMALY_MIN_STARTS, 40) && dnfRate >= 60) {
    anomalies.push({
      code: 'HIGH_DNF_RATE',
      detail: 'DNF rate at or above 60% of starts',
      observed: dnfRate,
      threshold: 60,
      severity: 'critical',
      columnId: 'dnfs',
    })
  }
  return anomalies.length ? anomalies : undefined
}

async function downloadDump() {
  await rm(workDir, { recursive: true, force: true })
  await mkdir(csvDir, { recursive: true })
  const res = await fetch(SOURCE_URL)
  if (!res.ok) {
    throw new Error(`Failed to download ${SOURCE_URL}: ${res.status} ${res.statusText}`)
  }
  const buf = Buffer.from(await res.arrayBuffer())
  await writeFile(zipPath, buf)
  execFileSync('unzip', ['-o', zipPath, '-d', csvDir], { stdio: 'inherit' })
  return createHash('sha256').update(buf).digest('hex')
}

async function loadCsv(name) {
  return parseCsv(await readFile(join(csvDir, name), 'utf8'))
}

async function main() {
  const snapshotDate = new Date().toISOString().slice(0, 10)
  const sha256 = await downloadDump()

  const drivers = await loadCsv('f1db-drivers.csv')
  const results = await loadCsv('f1db-races-race-results.csv')
  const seasons = await loadCsv('f1db-seasons-drivers.csv')
  const constructors = await loadCsv('f1db-constructors.csv')
  const countries = await loadCsv('f1db-countries.csv')

  const constructorNames = new Map(constructors.map((c) => [c.id, c.name]))
  const countryById = new Map(countries.map((c) => [c.id, c]))

  const constructorCounts = new Map()
  const dnfCounts = new Map()
  const firstYear = new Map()
  const lastYear = new Map()

  for (const result of results) {
    const driverId = result.driverId
    const year = toNumber(result.year)
    if (!constructorCounts.has(driverId)) constructorCounts.set(driverId, new Map())
    const cmap = constructorCounts.get(driverId)
    cmap.set(result.constructorId, (cmap.get(result.constructorId) ?? 0) + 1)

    if (!NON_START.has(result.positionText)) {
      if (result.positionText === 'DNF') {
        dnfCounts.set(driverId, (dnfCounts.get(driverId) ?? 0) + 1)
      }
    }

    if (year) {
      firstYear.set(driverId, Math.min(firstYear.get(driverId) ?? year, year))
      lastYear.set(driverId, Math.max(lastYear.get(driverId) ?? year, year))
    }
  }

  for (const season of seasons) {
    const year = toNumber(season.year)
    if (!year) continue
    firstYear.set(season.driverId, Math.min(firstYear.get(season.driverId) ?? year, year))
    lastYear.set(season.driverId, Math.max(lastYear.get(season.driverId) ?? year, year))
  }

  const ranked = drivers
    .map((d) => ({ driver: d, starts: toNumber(d.totalRaceStarts) }))
    .filter((d) => d.starts >= 1)
    .sort((a, b) => b.starts - a.starts || a.driver.name.localeCompare(b.driver.name))

  const rows = ranked.map(({ driver }) => {
    const starts = toNumber(driver.totalRaceStarts)
    const wins = toNumber(driver.totalRaceWins)
    const podiums = toNumber(driver.totalPodiums)
    const poles = toNumber(driver.totalPolePositions)
    const fastestLaps = toNumber(driver.totalFastestLaps)
    const points = round2(toNumber(driver.totalPoints))
    const dnfs = dnfCounts.get(driver.id) ?? 0
    const winRate = starts ? round2((wins / starts) * 100) : 0
    const dnfRate = starts ? round2((dnfs / starts) * 100) : 0
    const pointsPerStart = starts ? round2(points / starts) : 0
    const country = countryById.get(driver.nationalityCountryId)
    const nationality = country?.demonym || country?.name || driver.nationalityCountryId
    const constructor = primaryConstructor(constructorCounts.get(driver.id) ?? new Map(), constructorNames)
    const debut = firstYear.get(driver.id) ?? 0
    const era = debut ? decadeOf(debut) : 'unknown'

    const row = {
      id: driver.id,
      label: driver.name,
      group: era,
      kind: nationality,
      metrics: {
        starts,
        wins,
        podiums,
        poles,
        fastestLaps,
        points,
        dnfs,
        winRate,
        pointsPerStart,
        dnfRate,
      },
      values: {
        nationality,
        constructor,
        championships: toNumber(driver.totalChampionshipWins),
      },
      metadata: {
        fullName: driver.fullName,
        firstYear: debut || null,
        lastYear: lastYear.get(driver.id) ?? null,
        sourceDriverId: driver.id,
      },
    }
    const anomalies = buildAnomalies(row)
    if (anomalies) row.anomalies = anomalies
    return row
  })

  const dataset = {
    id: 'f1',
    title: 'Formula 1 (Drivers)',
    subtitle: `${rows.length} all-time drivers by career starts`,
    attribution: `Source: F1DB ${F1DB_RELEASE} (${RELEASE_PAGE}), snapshot ${snapshotDate}. CC BY 4.0.`,
    source: {
      name: 'F1DB',
      url: SOURCE_URL,
      releasePage: RELEASE_PAGE,
      release: F1DB_RELEASE,
      sha256,
      snapshotDate,
      license: 'CC-BY-4.0',
      selection: 'All drivers with F1DB totalRaceStarts >= 1, ranked by career starts',
      dnfDefinition: 'Race results with positionText=DNF (started but did not finish)',
    },
    columns: [
      { id: 'starts', label: 'Starts', type: 'metric', accent: '#38bdf8' },
      { id: 'wins', label: 'Wins', type: 'metric', accent: '#f59e0b' },
      { id: 'podiums', label: 'Podiums', type: 'metric', accent: '#a78bfa' },
      { id: 'poles', label: 'Poles', type: 'metric', accent: '#22c55e' },
      { id: 'fastestLaps', label: 'Fastest laps', type: 'metric', accent: '#14b8a6' },
      { id: 'points', label: 'Points', type: 'metric', accent: '#60a5fa' },
      { id: 'dnfs', label: 'DNFs', type: 'metric', accent: '#f87171' },
      { id: 'winRate', label: 'Win rate', type: 'metric', unit: '%', accent: '#fbbf24' },
      { id: 'pointsPerStart', label: 'Pts/start', type: 'metric', accent: '#818cf8' },
      { id: 'dnfRate', label: 'DNF rate', type: 'metric', unit: '%', accent: '#fb7185' },
      { id: 'nationality', label: 'Nationality', type: 'category', width: '110px' },
      { id: 'constructor', label: 'Constructor', type: 'category', width: '120px' },
      { id: 'championships', label: 'Titles', type: 'text', width: '64px' },
    ],
    rows,
  }

  const payload = `${JSON.stringify(dataset, null, 2)}\n`
  for (const outFile of outFiles) {
    await mkdir(dirname(outFile), { recursive: true })
    await writeFile(outFile, payload)
    console.log(`Wrote ${outFile}`)
  }
  const anomalyRows = rows.filter((r) => r.anomalies?.length).length
  console.log(`rows=${rows.length} anomalyRows=${anomalyRows} sha256=${sha256}`)
}

await main()
