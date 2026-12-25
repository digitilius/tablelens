import { describe, expect, it } from 'vitest'
import { parseDatasetText, validateUploadedDataset } from '../../src/lib/validate-upload'

const valid = {
  columns: [
    { id: 'latency', label: 'Latency', type: 'metric', unit: 'ms' },
    { id: 'team', label: 'Team', type: 'category' },
  ],
  rows: [{ id: 'a', label: 'API', metrics: { latency: 42 }, values: { team: 'Core' } }],
}

describe('validate upload', () => {
  it('accepts a valid TableLensDataset', () => {
    const result = validateUploadedDataset(valid)
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.data.rows).toHaveLength(1)
  })

  it('accepts gallery JSON that also carries metadata fields', () => {
    const result = validateUploadedDataset({ ...valid, title: 'Demo', attribution: 'test' })
    expect(result.ok).toBe(true)
  })

  it('reports JSON parse errors', () => {
    const result = parseDatasetText('{')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/JSON parse error/)
  })

  it('reports validateTableLensData errors', () => {
    const result = parseDatasetText(
      JSON.stringify({
        columns: [{ id: 'latency', label: 'Latency', type: 'metric' }],
        rows: [{ id: 'a', label: 'API', metrics: { missing: 1 } }],
      }),
    )
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/UNKNOWN_COLUMN/)
  })
})
