import { afterEach, describe, expect, it } from 'vitest'
import { DEFAULT_TABLE_LENS_LABELS, TableLensViewer, type TableLensDataset } from '@digitilius/tablelens'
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

const rangedData: TableLensDataset = {
  columns: [{ id: 'starts', label: 'Starts', type: 'metric' }],
  rows: [
    {
      id: 'fangio',
      label: 'Juan Manuel Fangio',
      group: '1950s',
      kind: 'AR',
      metrics: { starts: 51 },
      metadata: { firstYear: 1950, lastYear: 1958 },
    },
    {
      id: 'senna',
      label: 'Ayrton Senna',
      group: '1980s',
      kind: 'BR',
      metrics: { starts: 161 },
      metadata: { firstYear: 1984, lastYear: 1994 },
    },
  ],
}

describe('TableLensViewer labels', () => {
  it('keeps English defaults when labels are omitted', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: sampleData })
    expect(container.querySelector('.tl-search')?.getAttribute('placeholder')).toBe(
      DEFAULT_TABLE_LENS_LABELS.searchPlaceholder,
    )
    expect(container.querySelector('.tl-group-filter option')?.textContent).toBe('All groups')
    expect(container.querySelector('.tl-kind-filter option')?.textContent).toBe('All kinds')
    expect(container.querySelector(`label[for="${viewer.instanceId}-anomalies"]`)?.textContent).toBe(
      'Anomalies only',
    )
    expect(container.querySelector('.tl-scale-label')?.textContent).toBe('Scale')
    expect(container.querySelector('.tl-scale-select option[value="linear"]')?.textContent).toBe('Linear')
    expect(container.querySelector('.tl-scale-select option[value="log"]')?.textContent).toBe('Log')
    expect(container.querySelector('.tl-mode-btn')?.textContent).toBe('Expanded')
    expect(container.querySelector('.tl-header-label')?.textContent).toBe('Row')
    expect(container.querySelector('.tl-empty')?.textContent).toBe('No rows match the current filters.')
    viewer.destroy()
  })

  it('applies custom labels to the toolbar, empty state, and row chrome', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: rangedData,
      showGroupFilter: false,
      rangeFilter: {
        label: 'Годы',
        min: 1950,
        max: 2026,
        getRange: (row) => {
          const first = row.metadata?.firstYear
          const last = row.metadata?.lastYear
          if (typeof first !== 'number' || typeof last !== 'number') return null
          return [first, last]
        },
      },
      labels: {
        searchPlaceholder: 'Поиск строк…',
        allGroups: 'Все группы',
        allKinds: 'Все виды',
        anomaliesOnly: 'Только аномалии',
        scaleLabel: 'Шкала',
        scaleLinear: 'Линейная',
        scaleLog: 'Log',
        modeCompact: 'Компактный',
        modeExpanded: 'Развёрнутый',
        rowHeader: 'Строка',
        collapseRowAria: 'Свернуть строку',
        rangeFromAria: 'От',
        rangeToAria: 'До',
        emptyState: 'Нет подходящих строк.',
      },
    })

    expect(container.querySelector('.tl-search')?.getAttribute('placeholder')).toBe('Поиск строк…')
    expect(container.querySelector('.tl-kind-filter option')?.textContent).toBe('Все виды')
    expect(container.querySelector(`label[for="${viewer.instanceId}-anomalies"]`)?.textContent).toBe(
      'Только аномалии',
    )
    expect(container.querySelector('.tl-scale-label')?.textContent).toBe('Шкала')
    expect(container.querySelector('.tl-scale-select')?.getAttribute('aria-label')).toBe('Шкала')
    expect(container.querySelector('.tl-scale-select option[value="linear"]')?.textContent).toBe('Линейная')
    expect(container.querySelector('.tl-scale-select option[value="log"]')?.textContent).toBe('Log')
    expect(container.querySelector('.tl-mode-btn')?.textContent).toBe('Развёрнутый')
    expect(container.querySelector('.tl-header-label')?.textContent).toBe('Строка')
    expect(container.querySelector('.tl-range-filter-label')?.textContent).toBe('Годы')
    expect(container.querySelector('.tl-range-input--from')?.getAttribute('aria-label')).toBe('От')
    expect(container.querySelector('.tl-range-input--to')?.getAttribute('aria-label')).toBe('До')

    const row = container.querySelector('[data-row-id="senna"]') as HTMLElement
    row.click()
    const collapse = container.querySelector('[data-row-id="senna"] .tl-collapse-btn') as HTMLButtonElement
    expect(collapse.getAttribute('aria-label')).toBe('Свернуть строку')
    expect(collapse.title).toBe('Свернуть строку')

    viewer.setMode('expanded')
    expect(container.querySelector('.tl-mode-btn')?.textContent).toBe('Компактный')

    viewer.setFilter({ query: 'no-such-driver' })
    const empty = container.querySelector('.tl-empty') as HTMLElement
    expect(empty.hidden).toBe(false)
    expect(empty.textContent).toBe('Нет подходящих строк.')
    viewer.destroy()
  })

  it('fills unspecified label keys from the English defaults', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: sampleData,
      labels: { searchPlaceholder: 'Find rows' },
    })
    expect(container.querySelector('.tl-search')?.getAttribute('placeholder')).toBe('Find rows')
    expect(container.querySelector('.tl-group-filter option')?.textContent).toBe('All groups')
    expect(container.querySelector('.tl-scale-label')?.textContent).toBe('Scale')
    viewer.destroy()
  })
})
