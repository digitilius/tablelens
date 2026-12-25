import { afterEach, describe, expect, it } from 'vitest'
import { TableLensViewer, type TableLensDataset } from '@digitilius/tablelens'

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

const coreLocs = [100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 210, 220, 230, 240, 250, 260, 270, 280, 290]

const heavyTail: TableLensDataset = {
  columns: [
    { id: 'loc', label: 'LOC', type: 'metric' },
    { id: 'sizeKb', label: 'Size KB', type: 'metric' },
    { id: 'name', label: 'Name', type: 'text' },
  ],
  rows: [
    ...coreLocs.map((loc, i) => ({
      id: i === coreLocs.length - 1 ? 'e' : `c${i}`,
      label: i === coreLocs.length - 1 ? 'Epsilon' : `Core ${i}`,
      group: 'core',
      metrics: { loc, sizeKb: 10 + i },
      values: { name: `C${i}` },
    })),
    {
      id: 'parser',
      label: 'JPA2Parser',
      group: 'generated',
      metrics: { loc: 23128, sizeKb: 808 },
      values: { name: 'P' },
    },
  ],
}

function barWidth(container: HTMLElement, rowId: string, columnId: string): number {
  const bar = container.querySelector(
    `[data-row-id="${rowId}"] [data-column-id="${columnId}"] .tl-bar-fill`,
  ) as HTMLElement
  return Number.parseFloat(bar.style.width)
}

describe('TableLensViewer scaling', () => {
  it('defaults to linear scaling from the visible max', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: heavyTail, showToolbar: false })
    expect(viewer.getScaleMode()).toBe('linear')
    expect(barWidth(container, 'parser', 'loc')).toBeCloseTo(100, 5)
    expect(barWidth(container, 'e', 'loc')).toBeCloseTo((290 / 23128) * 100, 5)
    expect(container.querySelector('.tl-bar-clipped')).toBeFalsy()
    viewer.destroy()
  })

  it('clips P95 overflow bars and marks them in the DOM', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: heavyTail,
      showToolbar: false,
      scaleMode: 'clipped',
    })
    const parserBar = container.querySelector(
      '[data-row-id="parser"] [data-column-id="loc"] .tl-bar-fill',
    ) as HTMLElement
    expect(parserBar.classList.contains('tl-bar-clipped')).toBe(true)
    expect(parserBar.getAttribute('data-tl-clipped')).toBe('true')
    expect(parserBar.style.width).toBe('100%')
    expect(parserBar.getAttribute('title')).toMatch(/23,128 \(exceeds P95 cap of /)
    expect(barWidth(container, 'e', 'loc')).toBeGreaterThan(50)
    expect(container.querySelector('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')?.textContent).toBe('P95')
    viewer.destroy()
  })

  it('spreads log-scaled bars with log1p and shows a log header cue', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: heavyTail,
      showToolbar: false,
      scaleMode: 'log',
    })
    const expected = (Math.log1p(290) / Math.log1p(23128)) * 100
    expect(barWidth(container, 'e', 'loc')).toBeCloseTo(expected, 5)
    expect(barWidth(container, 'parser', 'loc')).toBeCloseTo(100, 5)
    expect(container.querySelector('.tl-bar-clipped')).toBeFalsy()
    expect(container.querySelector('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')?.textContent).toBe('log')
    viewer.destroy()
  })

  it('recalculates visible-scope bars when a filter hides the outlier', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: heavyTail,
      showToolbar: false,
      scaleScope: 'visible',
    })
    expect(barWidth(container, 'e', 'loc')).toBeLessThan(5)
    viewer.setFilter({ groups: ['core'] })
    expect(container.querySelector('[data-row-id="parser"]')).toBeFalsy()
    expect(barWidth(container, 'e', 'loc')).toBeCloseTo(100, 5)
    viewer.destroy()
  })

  it('keeps all-scope maxima after filtering out the outlier', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: heavyTail,
      showToolbar: false,
      scaleScope: 'all',
    })
    viewer.setFilter({ groups: ['core'] })
    expect(barWidth(container, 'e', 'loc')).toBeCloseTo((290 / 23128) * 100, 5)
    viewer.destroy()
  })

  it('honors a per-column scale override', () => {
    const container = mount()
    const data: TableLensDataset = {
      ...heavyTail,
      columns: [
        { id: 'loc', label: 'LOC', type: 'metric', scale: 'clipped' },
        { id: 'sizeKb', label: 'Size KB', type: 'metric', scale: 'log' },
        { id: 'name', label: 'Name', type: 'text' },
      ],
    }
    const viewer = new TableLensViewer({ container, data, showToolbar: false, scaleMode: 'linear' })
    expect(container.querySelector('[data-row-id="parser"] [data-column-id="loc"] .tl-bar-clipped')).toBeTruthy()
    const expectedLog = (Math.log1p(29) / Math.log1p(808)) * 100
    expect(barWidth(container, 'e', 'sizeKb')).toBeCloseTo(expectedLog, 5)
    expect(container.querySelector('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')?.textContent).toBe('P95')
    expect(container.querySelector('.tl-header-cell[data-column-id="sizeKb"] .tl-scale-cue')?.textContent).toBe('log')
    viewer.destroy()
  })

  it('emits scaleChange from setScaleMode and the toolbar select', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: heavyTail })
    const seen: string[] = []
    viewer.on('scaleChange', (p) => seen.push(`${p.scaleMode}:${p.clipPercentile}`))

    const select = container.querySelector('.tl-scale-select') as HTMLSelectElement
    expect(select).toBeTruthy()
    expect((select.closest('.tl-scale-control') as HTMLElement).hidden).toBe(false)
    expect([...select.options].map((opt) => opt.textContent)).toEqual(['Linear', 'P99', 'P98', 'P95', 'Log'])
    select.value = 'clip:95'
    select.dispatchEvent(new Event('change'))
    expect(viewer.getScaleMode()).toBe('clipped')
    expect(viewer.getClipPercentile()).toBe(95)
    expect(seen).toEqual(['clipped:95'])
    expect(container.querySelector('.tl-bar-clipped')).toBeTruthy()

    viewer.setScaleMode('log')
    expect(viewer.getScaleMode()).toBe('log')
    expect(seen).toEqual(['clipped:95', 'log:95'])
    viewer.setScaleMode('log')
    expect(seen).toEqual(['clipped:95', 'log:95'])
    expect(viewer.getDiagnostics().scaleMode).toBe('log')
    viewer.destroy()
  })

  it('applies setClipPercentile, shows custom toolbar labels, and badges P99', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: heavyTail,
      scaleMode: 'clipped',
      clipPercentile: 99,
    })
    expect(viewer.getClipPercentile()).toBe(99)
    expect((container.querySelector('.tl-scale-select') as HTMLSelectElement).value).toBe('clip:99')
    expect(container.querySelector('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')?.textContent).toBe('P99')

    const seen: Array<{ scaleMode: string; clipPercentile: number }> = []
    viewer.on('scaleChange', (p) => seen.push(p))
    viewer.setClipPercentile(99.5)
    expect(viewer.getClipPercentile()).toBe(99.5)
    expect(seen).toEqual([{ scaleMode: 'clipped', clipPercentile: 99.5 }])
    const select = container.querySelector('.tl-scale-select') as HTMLSelectElement
    expect([...select.options].map((opt) => opt.textContent)).toContain('P99.5')
    expect(select.value).toBe('clip:99.5')
    expect(container.querySelector('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')?.textContent).toBe('P99.5')
    viewer.destroy()
  })

  it('hides the scale control when the toolbar is off or there are no metric columns', () => {
    const textOnly: TableLensDataset = {
      columns: [{ id: 'name', label: 'Name', type: 'text' }],
      rows: [{ id: 'a', label: 'Alpha', metrics: {}, values: { name: 'A' } }],
    }
    const withToolbar = mount()
    const v1 = new TableLensViewer({ container: withToolbar, data: textOnly })
    expect((withToolbar.querySelector('.tl-scale-control') as HTMLElement).hidden).toBe(true)
    v1.destroy()

    const noToolbar = mount()
    const v2 = new TableLensViewer({ container: noToolbar, data: heavyTail, showToolbar: false })
    expect((noToolbar.querySelector('.tl-toolbar') as HTMLElement).hidden).toBe(true)
    v2.destroy()
  })
})
