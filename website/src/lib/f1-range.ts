import type { TableLensDataset, TableLensRangeFilter, TableLensRow } from '@digitilius/tablelens'

export function isFormula1DatasetUrl(datasetUrl: string): boolean {
  return datasetUrl.includes('f1-drivers')
}

export function f1CareerRange(row: TableLensRow): [number, number] | null {
  const first = row.metadata?.firstYear
  const last = row.metadata?.lastYear
  if (typeof first !== 'number' || typeof last !== 'number') return null
  if (!Number.isFinite(first) || !Number.isFinite(last)) return null
  return first <= last ? [first, last] : [last, first]
}

export function f1YearBounds(data: TableLensDataset): { min: number; max: number } | null {
  let min = Infinity
  let max = -Infinity
  for (const row of data.rows) {
    const range = f1CareerRange(row)
    if (!range) continue
    min = Math.min(min, range[0])
    max = Math.max(max, range[1])
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) return null
  return { min, max }
}

export function f1RangeFilter(data: TableLensDataset, label = 'Years'): TableLensRangeFilter | null {
  const bounds = f1YearBounds(data)
  if (!bounds) return null
  return {
    label,
    min: bounds.min,
    max: bounds.max,
    getRange: f1CareerRange,
  }
}
