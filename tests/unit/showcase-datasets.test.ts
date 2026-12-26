import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { validateTableLensData, type TableLensDataset } from '@digitilius/tablelens'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')

interface ShowcaseFile extends TableLensDataset {
  id: string
  title: string
  attribution: string
  source: {
    name: string
    url: string
    snapshotDate: string
    release?: string
    commitSha?: string
    sha256?: string
  }
}

function load(name: string): ShowcaseFile {
  return JSON.parse(readFileSync(join(root, 'demos/showcase/data', name), 'utf8')) as ShowcaseFile
}

describe('showcase real datasets', () => {
  it('validates the Formula 1 drivers snapshot', () => {
    const data = load('f1-drivers.json')
    expect(validateTableLensData(data).rows.length).toBe(794)
    expect(data.rows.length).toBe(794)
    expect(data.source.url).toContain('github.com/f1db/f1db/releases/download/')
    expect(data.source.snapshotDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(data.source.sha256).toMatch(/^[a-f0-9]{64}$/)
    expect(data.attribution).toContain('F1DB')
    expect(data.rows.every((r) => (r.metrics.starts ?? 0) >= 1)).toBe(true)
    const websiteCopy = JSON.parse(readFileSync(join(root, 'website/public/data/f1-drivers.json'), 'utf8'))
    expect(websiteCopy).toEqual(JSON.parse(readFileSync(join(root, 'demos/showcase/data/f1-drivers.json'), 'utf8')))
    const season1950 = data.rows.filter((row) => {
      const first = row.metadata?.firstYear
      const last = row.metadata?.lastYear
      return typeof first === 'number' && typeof last === 'number' && first <= 1950 && last >= 1950
    })
    expect(season1950.length).toBe(80)
    expect(season1950.length).toBeGreaterThan(11)

    const hamilton = data.rows.find((r) => r.id === 'lewis-hamilton')
    expect(hamilton?.metrics.starts).toBeGreaterThan(300)
    expect(hamilton?.metrics.wins).toBeGreaterThan(90)
    expect(hamilton?.label).toBe('Lewis Hamilton')

    const flagged = data.rows.filter((r) => r.anomalies?.length)
    expect(flagged.length).toBeGreaterThan(0)
    for (const row of flagged) {
      for (const anomaly of row.anomalies ?? []) {
        expect(typeof anomaly.observed).toBe('number')
        expect(typeof anomaly.threshold).toBe('number')
        if (anomaly.code === 'EXTRAORDINARY_WIN_RATE' || anomaly.code === 'HIGH_DNF_RATE') {
          expect(row.metrics.starts).toBeGreaterThanOrEqual(10)
        }
      }
    }
  })

  it('validates the Jmix repository metrics snapshot', () => {
    const data = load('jmix-metrics.json')
    expect(validateTableLensData(data).rows.length).toBeGreaterThanOrEqual(200)
    expect(data.rows.length).toBeLessThanOrEqual(300)
    expect(data.source.url).toBe('https://github.com/jmix-framework/jmix')
    expect(data.source.commitSha).toMatch(/^[a-f0-9]{40}$/)
    expect(data.source.snapshotDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(data.attribution).toContain('jmix-framework/jmix')

    const modules = new Set(data.rows.map((r) => r.group))
    expect(modules.has('jmix-core') || modules.has('jmix-data') || modules.has('jmix-flowui')).toBe(true)

    const flagged = data.rows.filter((r) => r.anomalies?.length)
    expect(flagged.length).toBeGreaterThan(0)
    for (const row of data.rows) {
      expect(row.metrics.loc).toBeGreaterThan(0)
      expect(row.values?.path).toEqual(expect.stringContaining('/src/main/java/'))
    }
    for (const row of flagged) {
      for (const anomaly of row.anomalies ?? []) {
        expect(typeof anomaly.observed).toBe('number')
        expect(typeof anomaly.threshold).toBe('number')
      }
    }
  })
})
