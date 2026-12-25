import { TableLensError } from './errors.js'
import type { TableLensRangeFilter, TableLensRow } from './types.js'

export interface NormalizedRangeFilter {
  label: string
  min: number
  max: number
  step: number
  initialMin: number
  initialMax: number
  getRange: (row: TableLensRow) => [number, number] | null
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function snapRangeValue(value: number, min: number, max: number, step: number): number {
  if (!Number.isFinite(value)) return min
  const clamped = Math.min(max, Math.max(min, value))
  if (!(step > 0) || max === min) return clamped
  const steps = Math.round((clamped - min) / step)
  const snapped = min + steps * step
  const bounded = Math.min(max, Math.max(min, snapped))
  return Number(bounded.toFixed(10))
}

export function clampRangePair(
  nextMin: number,
  nextMax: number,
  bounds: Pick<NormalizedRangeFilter, 'min' | 'max' | 'step'>,
): [number, number] {
  let min = snapRangeValue(nextMin, bounds.min, bounds.max, bounds.step)
  let max = snapRangeValue(nextMax, bounds.min, bounds.max, bounds.step)
  if (min > max) {
    const swap = min
    min = max
    max = swap
  }
  return [min, max]
}

export function normalizeRangeFilter(config: TableLensRangeFilter | undefined): NormalizedRangeFilter | null {
  if (!config) return null
  if (!isFiniteNumber(config.min) || !isFiniteNumber(config.max)) {
    throw new TableLensError('INVALID_DATA', 'rangeFilter min and max must be finite numbers')
  }
  if (config.min > config.max) {
    throw new TableLensError('INVALID_DATA', 'rangeFilter min must be <= max')
  }
  if (typeof config.getRange !== 'function') {
    throw new TableLensError('INVALID_DATA', 'rangeFilter getRange must be a function')
  }
  const step = config.step === undefined ? 1 : config.step
  if (!isFiniteNumber(step) || step <= 0) {
    throw new TableLensError('INVALID_DATA', 'rangeFilter step must be a positive finite number')
  }
  const initialMin = config.initialMin === undefined ? config.min : config.initialMin
  const initialMax = config.initialMax === undefined ? config.max : config.initialMax
  if (!isFiniteNumber(initialMin) || !isFiniteNumber(initialMax)) {
    throw new TableLensError('INVALID_DATA', 'rangeFilter initialMin and initialMax must be finite numbers')
  }
  const [activeMin, activeMax] = clampRangePair(initialMin, initialMax, {
    min: config.min,
    max: config.max,
    step,
  })
  return {
    label: config.label?.trim() || 'Range',
    min: config.min,
    max: config.max,
    step,
    initialMin: activeMin,
    initialMax: activeMax,
    getRange: config.getRange,
  }
}

export function readRowRange(
  row: TableLensRow,
  getRange: (row: TableLensRow) => [number, number] | null,
): [number, number] | null {
  const range = getRange(row)
  if (!range) return null
  const a = range[0]
  const b = range[1]
  if (!isFiniteNumber(a) || !isFiniteNumber(b)) return null
  return a <= b ? [a, b] : [b, a]
}

export function isFullRange(activeMin: number, activeMax: number, boundsMin: number, boundsMax: number): boolean {
  return activeMin === boundsMin && activeMax === boundsMax
}

export function rowOverlapsRange(
  row: TableLensRow,
  activeMin: number,
  activeMax: number,
  config: NormalizedRangeFilter,
): boolean {
  if (isFullRange(activeMin, activeMax, config.min, config.max)) return true
  const rowRange = readRowRange(row, config.getRange)
  if (!rowRange) return false
  return rowRange[0] <= activeMax && rowRange[1] >= activeMin
}

export function filterRowsByRange(
  rows: TableLensRow[],
  activeMin: number,
  activeMax: number,
  config: NormalizedRangeFilter | null,
): TableLensRow[] {
  if (!config) return rows
  return rows.filter((row) => rowOverlapsRange(row, activeMin, activeMax, config))
}

export function formatRangeReadout(min: number, max: number): string {
  return `${min}–${max}`
}
