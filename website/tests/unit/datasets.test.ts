import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { validateTableLensData } from '@digitilius/tablelens'
import { GALLERY_DATASETS, getGalleryDataset } from '../../src/lib/datasets'
import { f1CareerRange, f1RangeFilter, f1YearBounds } from '../../src/lib/f1-range'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')

describe('gallery datasets', () => {
  it('exposes only the two real open datasets', () => {
    expect(GALLERY_DATASETS.map((d) => d.slug)).toEqual(['formula-1', 'jmix-framework'])
    expect(getGalleryDataset('synthetic')).toBeUndefined()
    expect(JSON.stringify(GALLERY_DATASETS)).not.toMatch(/synthetic/i)
  })

  it('validates the Formula 1 snapshot served to the site', () => {
    const raw = JSON.parse(readFileSync(join(root, 'public/data/f1-drivers.json'), 'utf8'))
    const data = validateTableLensData({ columns: raw.columns, rows: raw.rows })
    expect(data.rows).toHaveLength(794)
    expect(getGalleryDataset('formula-1')?.rowCount).toBe(794)
    expect(raw.attribution).toContain('F1DB')
    expect(raw.attribution).toContain('CC BY 4.0')
    expect(data.rows.some((r) => r.id === 'lewis-hamilton')).toBe(true)
    expect(data.rows.every((r) => (r.metrics.starts ?? 0) >= 1)).toBe(true)
    expect(f1YearBounds(data)).toEqual({ min: 1950, max: 2026 })
    const alonso = data.rows.find((r) => r.id === 'fernando-alonso')
    expect(alonso && f1CareerRange(alonso)).toEqual([2001, 2026])
    expect(f1RangeFilter(data)?.label).toBe('Years')
    const season1950 = data.rows.filter((row) => {
      const range = f1CareerRange(row)
      return range !== null && range[0] <= 1950 && range[1] >= 1950
    })
    expect(season1950.length).toBe(80)
    expect(season1950.length).toBeGreaterThan(11)
  })

  it('validates the Jmix snapshot served to the site', () => {
    const raw = JSON.parse(readFileSync(join(root, 'public/data/jmix-metrics.json'), 'utf8'))
    const data = validateTableLensData({ columns: raw.columns, rows: raw.rows })
    expect(data.rows).toHaveLength(250)
    expect(raw.attribution).toContain('jmix-framework/jmix')
    expect(raw.attribution).toContain('Apache-2.0')
    expect(raw.source.commitSha).toMatch(/^433c7d6/)
  })
})
