import { describe, expect, it } from 'vitest'
import { TableLensError, validateTableLensData } from '@digitilius/tablelens'
import { sampleData } from './fixtures.js'

describe('validateTableLensData', () => {
  it('accepts valid data', () => {
    expect(validateTableLensData(sampleData).rows).toHaveLength(3)
  })

  it('rejects duplicate row ids', () => {
    expect(() =>
      validateTableLensData({
        ...sampleData,
        rows: [
          sampleData.rows[0],
          { ...sampleData.rows[1], id: sampleData.rows[0].id },
        ],
      }),
    ).toThrowError(TableLensError)
  })

  it('rejects unknown metric keys', () => {
    expect(() =>
      validateTableLensData({
        columns: sampleData.columns,
        rows: [{ id: 'x', label: 'X', metrics: { unknown: 1 } }],
      }),
    ).toThrowError(expect.objectContaining({ code: 'UNKNOWN_COLUMN' }))
  })
})