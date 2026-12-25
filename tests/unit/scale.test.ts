import { describe, expect, it } from 'vitest'
import {
  buildMetricScalePlan,
  computePercentile,
  formatClipPercentileLabel,
  logPercent,
  normalizeClipPercentile,
  scaleMetricValue,
  signedLog1p,
} from '../../src/scale.js'
import type { TableLensMetricColumn, TableLensRow } from '@digitilius/tablelens'

const locColumn: TableLensMetricColumn = { id: 'loc', label: 'LOC', type: 'metric' }

function rows(values: number[]): TableLensRow[] {
  return values.map((loc, i) => ({ id: `r${i}`, label: `R${i}`, metrics: { loc } }))
}

describe('scale math', () => {
  it('clamps clipPercentile into 50..99.99 and defaults invalid values to 95', () => {
    expect(normalizeClipPercentile(undefined)).toBe(95)
    expect(normalizeClipPercentile(Number.NaN)).toBe(95)
    expect(normalizeClipPercentile(10)).toBe(50)
    expect(normalizeClipPercentile(120)).toBe(99.99)
    expect(normalizeClipPercentile(97.5)).toBe(97.5)
    expect(normalizeClipPercentile(99.99)).toBe(99.99)
  })

  it('formats clip percentile badges without trailing zeros', () => {
    expect(formatClipPercentileLabel(99)).toBe('P99')
    expect(formatClipPercentileLabel(98)).toBe('P98')
    expect(formatClipPercentileLabel(95)).toBe('P95')
    expect(formatClipPercentileLabel(99.5)).toBe('P99.5')
    expect(formatClipPercentileLabel(99.9)).toBe('P99.9')
    expect(formatClipPercentileLabel(99.99)).toBe('P99.99')
  })

  it('computes an interpolated percentile', () => {
    expect(computePercentile([10], 95)).toBe(10)
    expect(computePercentile([1, 2, 3, 4, 5], 50)).toBe(3)
    const heavy = [10, 20, 30, 40, 50, 60, 70, 80, 90, 1000]
    const p95 = computePercentile(heavy, 95)
    expect(p95).toBeGreaterThan(90)
    expect(p95).toBeLessThan(1000)

    const twoFifty = Array.from({ length: 250 }, (_, i) => i + 1)
    twoFifty[247] = 800
    twoFifty[248] = 4000
    twoFifty[249] = 23000
    const p99 = computePercentile(twoFifty, 99)
    const aboveP99 = twoFifty.filter((v) => v > p99)
    expect(aboveP99.length).toBeGreaterThanOrEqual(2)
    expect(aboveP99.length).toBeLessThanOrEqual(3)
    expect(computePercentile(twoFifty, 99.99)).toBeGreaterThan(p99)
  })

  it('scales linear bars as value/max without clipping', () => {
    const plan = buildMetricScalePlan(locColumn, rows([10, 50, 100]), 'linear', 95)
    expect(plan.clipActive).toBe(false)
    expect(scaleMetricValue(50, plan)).toEqual({ pct: 50, clipped: false })
    expect(scaleMetricValue(100, plan)).toEqual({ pct: 100, clipped: false })
    expect(scaleMetricValue(-4, plan).pct).toBe(0)
    expect(scaleMetricValue(250, plan).pct).toBe(100)
  })

  it('winsorizes clipped bars at the P95 cap and flags overflow', () => {
    const values = [100, 120, 140, 160, 180, 200, 220, 240, 260, 23128]
    const plan = buildMetricScalePlan(locColumn, rows(values), 'clipped', 95)
    expect(plan.clipActive).toBe(true)
    expect(plan.cap).toBeGreaterThan(260)
    expect(plan.cap).toBeLessThan(23128)

    const under = scaleMetricValue(plan.cap, plan)
    expect(under.clipped).toBe(false)
    expect(under.pct).toBeCloseTo(100, 5)

    const mid = scaleMetricValue(plan.cap / 2, plan)
    expect(mid.clipped).toBe(false)
    expect(mid.pct).toBeCloseTo(50, 5)

    const outlier = scaleMetricValue(23128, plan)
    expect(outlier).toEqual({ pct: 100, clipped: true })
  })

  it('falls back to linear with no clip flag for uniform or tiny datasets', () => {
    const uniform = buildMetricScalePlan(locColumn, rows([40, 40, 40, 40]), 'clipped', 95)
    expect(uniform.clipActive).toBe(false)
    expect(scaleMetricValue(40, uniform)).toEqual({ pct: 100, clipped: false })

    const single = buildMetricScalePlan(locColumn, rows([12]), 'clipped', 95)
    expect(single.clipActive).toBe(false)
    expect(scaleMetricValue(12, single).clipped).toBe(false)

    const zeros = buildMetricScalePlan(locColumn, rows([0, 0, 0]), 'clipped', 95)
    expect(zeros.clipActive).toBe(false)
    expect(scaleMetricValue(0, zeros).pct).toBe(0)
    expect(Number.isFinite(scaleMetricValue(0, zeros).pct)).toBe(true)
  })

  it('uses log1p for non-negative log scaling and signed log1p when negatives exist', () => {
    expect(signedLog1p(-9)).toBeCloseTo(-Math.log1p(9), 10)
    expect(logPercent(0, 100, 0)).toBe(0)
    expect(logPercent(100, 100, 0)).toBeCloseTo(100, 8)

    const small = logPercent(10, 1000, 0)
    const linearSmall = (10 / 1000) * 100
    expect(small).toBeGreaterThan(linearSmall)
    expect(small).toBeCloseTo((Math.log1p(10) / Math.log1p(1000)) * 100, 8)

    const signed = logPercent(-9, 99, -9)
    expect(signed).toBe(0)
    expect(logPercent(99, 99, -9)).toBeCloseTo(100, 8)
    expect(Number.isFinite(logPercent(-3, 0, -3))).toBe(true)
    expect(logPercent(5, 0, 0)).toBe(0)
  })
})
