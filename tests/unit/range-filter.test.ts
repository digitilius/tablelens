import { afterEach, describe, expect, it } from 'vitest'
import { TableLensViewer, type TableLensDataset, type TableLensRow } from '@digitilius/tablelens'
import {
  clampRangePair,
  filterRowsByRange,
  normalizeRangeFilter,
  rowOverlapsRange,
} from '../../src/range-filter.js'

const hosts: HTMLElement[] = []

function mount(): HTMLElement {
  const el = document.createElement('div')
  document.body.appendChild(el)
  hosts.push(el)
  return el
}

afterEach(() => {
  for (const h of hosts) h.remove()
  hosts.length = 0
})

function careerRange(row: TableLensRow): [number, number] | null {
  const first = row.metadata?.firstYear
  const last = row.metadata?.lastYear
  if (typeof first !== 'number' || typeof last !== 'number') return null
  return [first, last]
}

const f1Like: TableLensDataset = {
  columns: [{ id: 'starts', label: 'Starts', type: 'metric' }],
  rows: [
    {
      id: 'fangio',
      label: 'Juan Manuel Fangio',
      group: '1950s',
      metrics: { starts: 51 },
      metadata: { firstYear: 1950, lastYear: 1958 },
    },
    {
      id: 'surer',
      label: 'Marc Surer',
      group: '1970s',
      metrics: { starts: 82 },
      metadata: { firstYear: 1979, lastYear: 1986 },
    },
    {
      id: 'senna',
      label: 'Ayrton Senna',
      group: '1980s',
      metrics: { starts: 161 },
      metadata: { firstYear: 1984, lastYear: 1994 },
    },
    {
      id: 'alonso',
      label: 'Fernando Alonso',
      group: '2000s',
      metrics: { starts: 400 },
      metadata: { firstYear: 2001, lastYear: 2026 },
    },
    {
      id: 'unknown',
      label: 'Unknown years',
      group: '2000s',
      metrics: { starts: 10 },
    },
  ],
}

const yearFilter = {
  label: 'Years',
  min: 1950,
  max: 2026,
  getRange: careerRange,
}

function visibleIds(container: HTMLElement): string[] {
  return [...container.querySelectorAll('.tl-row')].map((row) => (row as HTMLElement).dataset.rowId ?? '')
}

function barWidth(container: HTMLElement, rowId: string): number {
  const bar = container.querySelector(`[data-row-id="${rowId}"] .tl-bar-fill`) as HTMLElement
  return Number.parseFloat(bar.style.width)
}

describe('range filter overlap', () => {
  const config = normalizeRangeFilter(yearFilter)!

  it('matches every row, including null ranges, at the full configured interval', () => {
    const matched = filterRowsByRange(f1Like.rows, 1950, 2026, config)
    expect(matched.map((row) => row.id)).toEqual(['fangio', 'surer', 'senna', 'alonso', 'unknown'])
  })

  it('keeps careers that overlap a cross-decade window and drops those outside it', () => {
    const matched = filterRowsByRange(f1Like.rows, 1985, 2000, config)
    expect(matched.map((row) => row.id)).toEqual(['surer', 'senna'])
    expect(rowOverlapsRange(f1Like.rows[3], 1985, 2000, config)).toBe(false)
    expect(rowOverlapsRange(f1Like.rows[3], 1985, 2002, config)).toBe(true)
    expect(rowOverlapsRange(f1Like.rows[1], 1985, 2000, config)).toBe(true)
  })

  it('excludes rows with a null range once the interval is narrowed', () => {
    expect(rowOverlapsRange(f1Like.rows[4], 1985, 2000, config)).toBe(false)
  })
})

describe('range filter bounds', () => {
  it('clamps values and keeps min <= max', () => {
    expect(clampRangePair(1940, 2030, { min: 1950, max: 2026, step: 1 })).toEqual([1950, 2026])
    expect(clampRangePair(2000, 1985, { min: 1950, max: 2026, step: 1 })).toEqual([1985, 2000])
    expect(clampRangePair(1985.4, 2000.6, { min: 1950, max: 2026, step: 1 })).toEqual([1985, 2001])
  })
})

describe('TableLensViewer rangeFilter', () => {
  it('renders a dual-handle Years slider and filters overlapping careers', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: f1Like,
      rangeFilter: yearFilter,
      showGroupFilter: false,
    })

    expect(container.querySelector('.tl-range-filter')).toBeTruthy()
    expect(container.querySelector('.tl-range-filter-label')?.textContent).toBe('Years')
    expect(container.querySelector('.tl-range-readout')?.textContent).toBe('1950–2026')
    expect((container.querySelector('.tl-range-input--from') as HTMLInputElement).getAttribute('aria-label')).toBe(
      'From',
    )
    expect((container.querySelector('.tl-range-input--to') as HTMLInputElement).getAttribute('aria-label')).toBe('To')
    expect(visibleIds(container)).toHaveLength(5)

    const rangeEvents: Array<{ min: number; max: number }> = []
    const filterEvents: number[] = []
    viewer.on('rangeFilterChange', (payload) => rangeEvents.push(payload))
    viewer.on('filterChange', (payload) => filterEvents.push(payload.visibleCount))

    viewer.setRangeFilter(1985, 2000)
    expect(viewer.getRangeFilter()).toEqual([1985, 2000])
    expect(container.querySelector('.tl-range-readout')?.textContent).toBe('1985–2000')
    expect(visibleIds(container)).toEqual(['surer', 'senna'])
    expect(container.querySelector('[data-row-id="alonso"]')).toBeFalsy()
    expect(rangeEvents).toEqual([{ min: 1985, max: 2000 }])
    expect(filterEvents.at(-1)).toBe(2)

    viewer.setRangeFilter(1985, 2002)
    expect(visibleIds(container)).toEqual(['surer', 'senna', 'alonso'])
    viewer.destroy()
  })

  it('clamps setRangeFilter, swaps inverted bounds, and keeps thumbs from crossing', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: f1Like, rangeFilter: yearFilter })
    viewer.setRangeFilter(1940, 2030)
    expect(viewer.getRangeFilter()).toEqual([1950, 2026])

    viewer.setRangeFilter(2000, 1985)
    expect(viewer.getRangeFilter()).toEqual([1985, 2000])

    const from = container.querySelector('.tl-range-input--from') as HTMLInputElement
    const to = container.querySelector('.tl-range-input--to') as HTMLInputElement
    from.value = '2010'
    from.dispatchEvent(new Event('input', { bubbles: true }))
    expect(viewer.getRangeFilter()).toEqual([2000, 2000])
    expect(from.value).toBe('2000')

    to.value = '1990'
    to.dispatchEvent(new Event('input', { bubbles: true }))
    expect(viewer.getRangeFilter()).toEqual([2000, 2000])
    expect(to.value).toBe('2000')
    viewer.destroy()
  })

  it('hides the group dropdown while keeping compact group ticks', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: f1Like,
      rangeFilter: yearFilter,
      showGroupFilter: false,
    })
    const group = container.querySelector('.tl-group-filter') as HTMLSelectElement
    expect(group.hidden).toBe(true)
    expect(container.querySelector('.tl-compact-tick')).toBeTruthy()
    viewer.destroy()
  })

  it('returns null from getRangeFilter when rangeFilter is omitted', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: f1Like })
    expect(viewer.getRangeFilter()).toBeNull()
    expect(container.querySelector('.tl-range-filter')).toBeFalsy()
    expect((container.querySelector('.tl-group-filter') as HTMLSelectElement).hidden).toBe(false)
    viewer.setRangeFilter(1985, 2000)
    expect(viewer.getRangeFilter()).toBeNull()
    viewer.destroy()
  })

  it('rescales visible bars after a range filter when scaleScope is visible', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: f1Like,
      rangeFilter: yearFilter,
      scaleScope: 'visible',
      showToolbar: true,
    })
    expect(barWidth(container, 'alonso')).toBeCloseTo(100, 5)
    expect(barWidth(container, 'senna')).toBeCloseTo((161 / 400) * 100, 5)

    viewer.setRangeFilter(1985, 2000)
    expect(barWidth(container, 'senna')).toBeCloseTo(100, 5)
    expect(barWidth(container, 'surer')).toBeCloseTo((82 / 161) * 100, 5)
    viewer.destroy()
  })

  it('keeps full-dataset bar scale when scaleScope is all', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: f1Like,
      rangeFilter: yearFilter,
      scaleScope: 'all',
    })
    viewer.setRangeFilter(1985, 2000)
    expect(barWidth(container, 'senna')).toBeCloseTo((161 / 400) * 100, 5)
    viewer.destroy()
  })
})
