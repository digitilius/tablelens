import { describe, expect, it, afterEach } from 'vitest'
import { TableLensViewer, TableLensError } from '@digitilius/tablelens'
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

describe('TableLensViewer', () => {
  it('emits selection and focus on row click', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: sampleData, showToolbar: false })
    const selection: string[] = []
    viewer.on('selectionChange', (p) => selection.push(p.rowId ?? ''))
    const row = container.querySelector('[data-row-id="r2"]') as HTMLElement
    row.click()
    expect(selection).toContain('r2')
    expect(viewer.getFocalRowIds()).toEqual(['r2'])
    viewer.destroy()
  })

  it('sorts via header click', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: sampleData, showToolbar: false })
    const header = container.querySelector('[data-column-id="score"]') as HTMLButtonElement
    header.click()
    expect(viewer.getSort()).toEqual({ columnId: 'score', direction: 'desc' })
    viewer.destroy()
  })

  it('applies theme attribute', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: sampleData, theme: 'dark' })
    expect(container.querySelector('[data-tl-theme="dark"]')).toBeTruthy()
    expect(container.getAttribute('data-tl-theme')).toBe('dark')
    viewer.setTheme('minimal')
    expect(container.querySelector('[data-tl-theme="minimal"]')).toBeTruthy()
    expect(container.getAttribute('data-tl-theme')).toBe('minimal')
    viewer.destroy()
  })

  it('shows compact labels, text values, and focal anomaly details in a row strip', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: sampleData, showToolbar: false })
    expect(container.getAttribute('data-tl-compact-labels')).toBe('true')
    const compact = container.querySelector('[data-row-id="r2"]') as HTMLElement
    expect(compact.querySelector('.tl-compact-tick')).toBeTruthy()
    expect(compact.querySelector('.tl-label-compact')?.textContent).toBe('Beta')
    expect(compact.querySelector('[data-column-id="name"] .tl-text-value')?.textContent).toBe('Beta svc')
    expect(compact.querySelector('[data-column-id="tier"] .tl-text-value')?.textContent).toBe('silver')
    const focal = container.querySelector('[data-row-id="r1"]') as HTMLElement
    focal.click()
    const expanded = container.querySelector('[data-row-id="r1"]') as HTMLElement
    expect(expanded.querySelector('.tl-label')?.textContent).toBe('Alpha')
    expect(expanded.querySelector('.tl-activate-btn')).toBeTruthy()
    expect(expanded.querySelector('.tl-row-anomalies')).toBeTruthy()
    expect(expanded.querySelector('.tl-anomaly-list')).toBeFalsy()
    expect(expanded.querySelector('.tl-row-anomaly-text')?.textContent).toContain('HIGH')
    viewer.destroy()
  })

  it('can opt out of compact labels for bar-only strips', () => {
    const container = mount()
    const viewer = new TableLensViewer({
      container,
      data: sampleData,
      showToolbar: false,
      compactLabels: false,
    })
    expect(container.getAttribute('data-tl-compact-labels')).toBe('false')
    const compact = container.querySelector('[data-row-id="r2"]') as HTMLElement
    expect(compact.querySelector('.tl-compact-tick')).toBeTruthy()
    expect(compact.querySelector('.tl-label-compact')?.textContent).toBe('Beta')
    expect(compact.querySelector('.tl-text-value')).toBeFalsy()
    viewer.destroy()
  })

  it('isolates multiple instances', () => {
    const a = mount()
    const b = mount()
    const va = new TableLensViewer({ container: a, data: sampleData })
    const vb = new TableLensViewer({ container: b, data: sampleData })
    expect(va.instanceId).not.toBe(vb.instanceId)
    va.destroy()
    vb.destroy()
    expect(a.childNodes.length).toBe(0)
  })

  it('throws after destroy', () => {
    const container = mount()
    const viewer = new TableLensViewer({ container, data: sampleData })
    viewer.destroy()
    expect(() => viewer.setMode('expanded')).toThrowError(TableLensError)
    expect(() => viewer.setScaleMode('clipped')).toThrowError(TableLensError)
  })
})