import { describe, expect, it } from 'vitest'
import { nextSortState, sortRows } from '../../src/sort.js'
import { filterRows } from '../../src/filter.js'
import { sampleData } from './fixtures.js'

describe('sorting', () => {
  it('cycles metric desc → asc → none', () => {
    const col = sampleData.columns[0]
    const s1 = nextSortState(col, null)
    expect(s1).toEqual({ columnId: 'score', direction: 'desc' })
    const s2 = nextSortState(col, s1)
    expect(s2).toEqual({ columnId: 'score', direction: 'asc' })
    expect(nextSortState(col, s2)).toBeNull()
  })

  it('sorts metrics with label tie-break', () => {
    const sorted = sortRows(sampleData.rows, sampleData.columns, {
      columnId: 'score',
      direction: 'asc',
    })
    expect(sorted.map((r) => r.id)).toEqual(['r2', 'r3', 'r1'])
  })
})

describe('filtering', () => {
  it('filters by query and anomalies', () => {
    const q = filterRows(sampleData.rows, { query: 'Beta' })
    expect(q).toHaveLength(1)
    const a = filterRows(sampleData.rows, { anomaliesOnly: true })
    expect(a.map((r) => r.id)).toEqual(['r1'])
  })
})