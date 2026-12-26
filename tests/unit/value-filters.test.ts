import { afterEach, describe, expect, it } from 'vitest'
import { TableLensViewer, type TableLensDataset } from '@digitilius/tablelens'
import { collectValueFilterOptions, filterRowsByValueFilters } from '../../src/filter.js'
import { sampleData } from './fixtures.js'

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

const teamData: TableLensDataset = {
  columns: [
    { id: 'starts', label: 'Starts', type: 'metric' },
    { id: 'constructor', label: 'Constructor', type: 'category' },
  ],
  rows: [
    {
      id: 'hamilton',
      label: 'Lewis Hamilton',
      group: '2000s',
      kind: 'British',
      metrics: { starts: 300 },
      values: { constructor: 'Mercedes' },
    },
    {
      id: 'leclerc',
      label: 'Charles Leclerc',
      group: '2010s',
      kind: 'Monegasque',
      metrics: { starts: 140 },
      values: { constructor: 'Ferrari' },
      anomalies: [{ code: 'NOTE', severity: 'info' }],
    },
    {
      id: 'sainz',
      label: 'Carlos Sainz',
      group: '2010s',
      kind: 'Spanish',
      metrics: { starts: 200 },
      values: { constructor: 'Ferrari' },
    },
    {
      id: 'blank',
      label: 'No Team',
      group: '2010s',
      kind: 'Spanish',
      metrics: { starts: 1 },
      values: { constructor: '  ' },
    },
  ],
}

describe('value filter helpers', () => {
  it('collects sorted unique non-empty string values', () => {
    expect(collectValueFilterOptions(teamData.rows, 'constructor')).toEqual(['Ferrari', 'Mercedes'])
    expect(collectValueFilterOptions(sampleData.rows, 'tier')).toEqual(['bronze', 'gold', 'silver'])
  })

  it('filters rows by active value filters', () => {
    expect(filterRowsByValueFilters(teamData.rows, { constructor: null })).toHaveLength(4)
    expect(filterRowsByValueFilters(teamData.rows, { constructor: 'Ferrari' }).map((row) => row.id)).toEqual([
      'leclerc',
      'sainz',
    ])
  })
})

describe('TableLensViewer valueFilters', () => {
  it('renders a sorted dropdown with the allLabel empty option', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: teamData,
      valueFilters: [{ columnId: 'constructor', allLabel: 'All teams', ariaLabel: 'Filter by team' }],
    })
    const select = container.querySelector('.tl-value-filter') as HTMLSelectElement
    expect(select).toBeTruthy()
    expect(select.getAttribute('aria-label')).toBe('Filter by team')
    expect([...select.options].map((option) => option.textContent)).toEqual(['All teams', 'Ferrari', 'Mercedes'])
    expect(select.value).toBe('')
    expect(viewer.getValueFilters()).toEqual({ constructor: null })
    viewer.destroy()
  })

  it('filters visible rows, composes with search, and reports live counts', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: teamData,
      valueFilters: [{ columnId: 'constructor', allLabel: 'All teams' }],
    })
    const changes: Array<{ visibleCount: number; totalCount: number }> = []
    viewer.on('filterChange', (payload) => {
      changes.push({ visibleCount: payload.visibleCount, totalCount: payload.totalCount })
    })

    expect(viewer.getTotalRowCount()).toBe(4)
    expect(viewer.getVisibleRowCount()).toBe(4)

    viewer.setValueFilter('constructor', 'Ferrari')
    expect(viewer.getValueFilters()).toEqual({ constructor: 'Ferrari' })
    expect(viewer.getVisibleRowCount()).toBe(2)
    expect(container.querySelectorAll('.tl-row')).toHaveLength(2)
    expect(changes.at(-1)).toEqual({ visibleCount: 2, totalCount: 4 })

    viewer.setFilter({ query: 'Sainz' })
    expect(viewer.getVisibleRowCount()).toBe(1)
    expect(container.querySelector('[data-row-id="sainz"]')).toBeTruthy()

    viewer.setFilter({ anomaliesOnly: true })
    expect(viewer.getVisibleRowCount()).toBe(1)
    expect(container.querySelector('[data-row-id="leclerc"]')).toBeTruthy()

    viewer.setValueFilter('constructor', null)
    viewer.setFilter({})
    expect(viewer.getVisibleRowCount()).toBe(4)
    expect(viewer.getValueFilters()).toEqual({ constructor: null })
    viewer.destroy()
  })

  it('updates the dropdown when the select changes', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: teamData,
      valueFilters: [{ columnId: 'constructor', allLabel: 'All teams' }],
    })
    const select = container.querySelector('.tl-value-filter') as HTMLSelectElement
    select.value = 'Mercedes'
    select.dispatchEvent(new Event('change'))
    expect(viewer.getValueFilters()).toEqual({ constructor: 'Mercedes' })
    expect(viewer.getVisibleRowCount()).toBe(1)
    expect(container.querySelector('[data-row-id="hamilton"]')).toBeTruthy()
    viewer.destroy()
  })

  it('composes with kind filters and range filters', () => {
    const container = mount()
    const ranged: TableLensDataset = {
      ...teamData,
      rows: teamData.rows.map((row, index) => ({
        ...row,
        metadata: { firstYear: 1950 + index, lastYear: 1960 + index },
      })),
    }
    const viewer = new TableLensViewer({
      container,
      data: ranged,
      showGroupFilter: false,
      rangeFilter: {
        min: 1950,
        max: 1970,
        getRange: (row) => {
          const first = row.metadata?.firstYear
          const last = row.metadata?.lastYear
          if (typeof first !== 'number' || typeof last !== 'number') return null
          return [first, last]
        },
      },
      valueFilters: [{ columnId: 'constructor', allLabel: 'All teams' }],
    })
    viewer.setValueFilter('constructor', 'Ferrari')
    viewer.setFilter({ kinds: ['Spanish'] })
    expect(viewer.getVisibleRowCount()).toBe(1)
    expect(container.querySelector('[data-row-id="sainz"]')).toBeTruthy()

    viewer.setFilter({})
    viewer.setRangeFilter(1950, 1951)
    expect(viewer.getVisibleRowCount()).toBe(1)
    expect(container.querySelector('[data-row-id="leclerc"]')).toBeTruthy()
    viewer.destroy()
  })
})
