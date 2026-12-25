import {
  DEFAULT_TABLE_LENS_OPTIONS,
  TABLE_LENS_CLIP_PERCENTILE_MAX,
  TABLE_LENS_CLIP_PERCENTILE_MIN,
  type TableLensColumn,
  type TableLensMetricColumn,
  type TableLensRow,
  type TableLensScaleMode,
} from './types.js'

export interface MetricScalePlan {
  mode: TableLensScaleMode
  max: number
  min: number
  cap: number
  clipActive: boolean
  clipPercentile: number
}

export interface MetricScaleResult {
  pct: number
  clipped: boolean
}

export function isScaleMode(value: unknown): value is TableLensScaleMode {
  return value === 'linear' || value === 'clipped' || value === 'log'
}

export function normalizeClipPercentile(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) {
    return DEFAULT_TABLE_LENS_OPTIONS.clipPercentile
  }
  return Math.min(TABLE_LENS_CLIP_PERCENTILE_MAX, Math.max(TABLE_LENS_CLIP_PERCENTILE_MIN, value))
}

export function resolveColumnScaleMode(
  column: TableLensColumn,
  viewerMode: TableLensScaleMode,
): TableLensScaleMode {
  if (column.type === 'metric' && isScaleMode(column.scale)) return column.scale
  return viewerMode
}

export function metricValue(row: TableLensRow, columnId: string): number {
  const v = row.metrics[columnId]
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

export function collectMetricValues(rows: TableLensRow[], columnId: string): number[] {
  return rows.map((row) => metricValue(row, columnId))
}

export function computePercentile(values: number[], percentile: number): number {
  const finite = values.filter((v) => Number.isFinite(v)).slice().sort((a, b) => a - b)
  if (finite.length === 0) return 0
  if (finite.length === 1) return finite[0]
  const p = normalizeClipPercentile(percentile)
  const rank = (p / 100) * (finite.length - 1)
  const lo = Math.floor(rank)
  const hi = Math.ceil(rank)
  if (lo === hi) return finite[lo]
  const weight = rank - lo
  return finite[lo] * (1 - weight) + finite[hi] * weight
}

export function signedLog1p(value: number): number {
  if (!Number.isFinite(value) || value === 0) return 0
  return Math.sign(value) * Math.log1p(Math.abs(value))
}

export function clampPct(pct: number): number {
  if (!Number.isFinite(pct)) return 0
  return Math.min(100, Math.max(0, pct))
}

export function linearPercent(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0
  return clampPct((value / max) * 100)
}

export function logPercent(value: number, max: number, min: number): number {
  if (!Number.isFinite(value)) return 0
  const safeMax = Number.isFinite(max) ? max : 0
  const safeMin = Number.isFinite(min) ? min : 0

  if (safeMin >= 0 && safeMax >= 0) {
    const denom = Math.log1p(Math.max(0, safeMax))
    if (!(denom > 0)) return 0
    return clampPct((Math.log1p(Math.max(0, value)) / denom) * 100)
  }

  const transformed = signedLog1p(value)
  const tMin = signedLog1p(safeMin)
  const tMax = signedLog1p(safeMax)
  const span = tMax - tMin
  if (!(span > 0) || !Number.isFinite(span)) return 0
  return clampPct(((transformed - tMin) / span) * 100)
}

export function dataMetricMax(values: number[]): number {
  let max = 0
  for (const v of values) {
    if (v > max) max = v
  }
  return max
}

export function dataMetricMin(values: number[]): number {
  if (values.length === 0) return 0
  let min = values[0]
  for (const v of values) {
    if (v < min) min = v
  }
  return Number.isFinite(min) ? min : 0
}

export function resolveLinearMax(values: number[], columnMax?: number): number {
  if (columnMax !== undefined && columnMax > 0) return columnMax
  const max = dataMetricMax(values)
  return max > 0 ? max : 1
}

export function buildMetricScalePlan(
  column: TableLensMetricColumn,
  rows: TableLensRow[],
  viewerMode: TableLensScaleMode,
  clipPercentile: number,
): MetricScalePlan {
  const values = collectMetricValues(rows, column.id)
  const mode = resolveColumnScaleMode(column, viewerMode)
  const min = dataMetricMin(values)
  const max = resolveLinearMax(values, column.max)
  const percentile = normalizeClipPercentile(clipPercentile)
  const cap = computePercentile(values, percentile)
  const exceedsCap = values.some((v) => v > cap)
  const clipActive = mode === 'clipped' && cap > 0 && cap < max && exceedsCap
  return { mode, max, min, cap, clipActive, clipPercentile: percentile }
}

export function scaleMetricValue(value: number, plan: MetricScalePlan): MetricScaleResult {
  const safeValue = Number.isFinite(value) ? value : 0
  if (plan.mode === 'log') {
    return { pct: logPercent(safeValue, plan.max, plan.min), clipped: false }
  }
  if (plan.mode === 'clipped' && plan.clipActive) {
    const clipped = safeValue > plan.cap
    const pct = clipped ? 100 : linearPercent(safeValue, plan.cap)
    return { pct, clipped }
  }
  return { pct: linearPercent(safeValue, plan.max), clipped: false }
}

export function formatScaleNumber(value: number): string {
  if (!Number.isFinite(value)) return '0'
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 })
}

export function formatClipPercentileNumber(percentile: number): string {
  const p = normalizeClipPercentile(percentile)
  const rounded = Math.round(p * 100) / 100
  if (Number.isInteger(rounded)) return String(rounded)
  return String(rounded)
    .replace(/(\.\d*?)0+$/, '$1')
    .replace(/\.$/, '')
}

export function formatClipPercentileLabel(percentile: number): string {
  return `P${formatClipPercentileNumber(percentile)}`
}

export function normalizeRowActionLabel(value: string | false | undefined): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function clippedBarTitle(value: number, cap: number, percentile: number): string {
  return `${formatScaleNumber(value)} (exceeds ${formatClipPercentileLabel(percentile)} cap of ${formatScaleNumber(cap)})`
}
