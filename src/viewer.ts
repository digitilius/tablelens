import { TableLensError } from './errors.js'
import {
  filterRows,
  normalizeFilter,
  collectCategories,
  collectValueFilterOptions,
  filterRowsByValueFilters,
  EMPTY_FILTER,
} from './filter.js'
import {
  clampRangePair,
  filterRowsByRange,
  formatRangeReadout,
  normalizeRangeFilter,
  type NormalizedRangeFilter,
} from './range-filter.js'
import { createInstanceId } from './instance-id.js'
import { resolveTableLensLabels } from './labels.js'
import { nextSortState, sortRows } from './sort.js'
import {
  DEFAULT_TABLE_LENS_OPTIONS,
  type TableLensAnomaly,
  type TableLensDataset,
  type TableLensEventMap,
  type TableLensFilterState,
  type TableLensLabels,
  type TableLensMode,
  type TableLensRow,
  type TableLensScaleMode,
  type TableLensScaleScope,
  type TableLensSortState,
  type TableLensThemeName,
  type TableLensValueFilter,
  type TableLensViewerOptions,
  type TableLensDiagnostics,
} from './types.js'
import { validateTableLensData } from './validate.js'
import { clearElement, el, severityClass } from './dom.js'
import {
  buildMetricScalePlan,
  clippedBarTitle,
  formatClipPercentileLabel,
  formatClipPercentileNumber,
  isScaleMode,
  metricValue,
  normalizeClipPercentile,
  normalizeRowActionLabel,
  scaleMetricValue,
  type MetricScalePlan,
} from './scale.js'

const TOOLBAR_CLIP_PRESETS = [99, 98, 95] as const

function isInteractiveEventTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return !!target.closest('button, a, input, select, textarea, label')
}

function clipSelectValue(percentile: number): string {
  return `clip:${formatClipPercentileNumber(percentile)}`
}

type EventHandler<K extends keyof TableLensEventMap> = (payload: TableLensEventMap[K]) => void

function assertContainer(container: HTMLElement): void {
  if (!(container instanceof HTMLElement)) {
    throw new TableLensError('INVALID_CONTAINER')
  }
}

function formatAnomaly(anomaly: TableLensAnomaly): string {
  const parts = [anomaly.code]
  if (anomaly.detail) parts.push(anomaly.detail)
  if (anomaly.observed !== undefined && anomaly.threshold !== undefined) {
    parts.push(`(${anomaly.observed} vs ${anomaly.threshold})`)
  }
  return parts.join(' — ')
}

function normalizeValueFilters(filters: TableLensValueFilter[] | undefined): TableLensValueFilter[] {
  if (!filters?.length) return []
  const seen = new Set<string>()
  const normalized: TableLensValueFilter[] = []
  for (const filter of filters) {
    const columnId = typeof filter?.columnId === 'string' ? filter.columnId.trim() : ''
    const allLabel = typeof filter?.allLabel === 'string' ? filter.allLabel : ''
    if (!columnId || !allLabel || seen.has(columnId)) continue
    seen.add(columnId)
    const ariaLabel = typeof filter.ariaLabel === 'string' && filter.ariaLabel.trim() ? filter.ariaLabel.trim() : undefined
    normalized.push(ariaLabel ? { columnId, allLabel, ariaLabel } : { columnId, allLabel })
  }
  return normalized
}

function groupTickColor(group?: string): string {
  if (!group) return 'var(--tl-muted)'
  let hash = 0
  for (let i = 0; i < group.length; i++) {
    hash = (hash * 31 + group.charCodeAt(i)) >>> 0
  }
  return `hsl(${hash % 360} 58% 42%)`
}

export class TableLensViewer {
  readonly instanceId: string

  private destroyed = false
  private container: HTMLElement
  private root!: HTMLElement
  private toolbarEl!: HTMLElement
  private bodyEl!: HTMLElement
  private headerEl!: HTMLElement
  private emptyEl!: HTMLElement
  private searchInput!: HTMLInputElement
  private anomaliesToggle!: HTMLInputElement
  private modeBtn!: HTMLButtonElement
  private scaleControl!: HTMLElement
  private scaleSelect!: HTMLSelectElement
  private groupFilterSelect!: HTMLSelectElement
  private valueFilterSelects = new Map<string, HTMLSelectElement>()
  private rangeFromInput: HTMLInputElement | null = null
  private rangeToInput: HTMLInputElement | null = null
  private rangeFillEl: HTMLElement | null = null
  private rangeReadoutEl: HTMLElement | null = null
  private eventLogEl: HTMLElement | null = null

  private data: TableLensDataset
  private theme: TableLensThemeName
  private mode: TableLensMode
  private showToolbar: boolean
  private showGroupFilter: boolean
  private rangeFilter: NormalizedRangeFilter | null
  private rangeMin: number
  private rangeMax: number
  private valueFilterConfigs: TableLensValueFilter[]
  private valueFilterState: Record<string, string | null>
  private multiFocus: boolean
  private compactLabels: boolean
  private rowActionLabel: string | null
  private scaleMode: TableLensScaleMode
  private clipPercentile: number
  private scaleScope: TableLensScaleScope
  private labels: TableLensLabels
  private sort: TableLensSortState | null
  private filter: TableLensFilterState
  private selectedRowId: string | null
  private focalRowIds: Set<string>
  private columnScales = new Map<string, MetricScalePlan>()

  private listeners = new Map<keyof TableLensEventMap, Set<EventHandler<keyof TableLensEventMap>>>()
  private keyHandler = (e: KeyboardEvent) => this.onKeyDown(e)
  private boundContainer = false

  constructor(options: TableLensViewerOptions) {
    assertContainer(options.container)
    this.container = options.container
    this.instanceId = createInstanceId()
    this.data = validateTableLensData(options.data)
    this.theme = options.theme ?? DEFAULT_TABLE_LENS_OPTIONS.theme
    this.mode = options.mode ?? DEFAULT_TABLE_LENS_OPTIONS.mode
    this.showToolbar = options.showToolbar ?? DEFAULT_TABLE_LENS_OPTIONS.showToolbar
    this.showGroupFilter = options.showGroupFilter ?? DEFAULT_TABLE_LENS_OPTIONS.showGroupFilter
    this.rangeFilter = normalizeRangeFilter(options.rangeFilter)
    this.rangeMin = this.rangeFilter?.initialMin ?? 0
    this.rangeMax = this.rangeFilter?.initialMax ?? 0
    this.valueFilterConfigs = normalizeValueFilters(options.valueFilters)
    this.valueFilterState = Object.fromEntries(this.valueFilterConfigs.map((filter) => [filter.columnId, null]))
    this.multiFocus = options.multiFocus ?? DEFAULT_TABLE_LENS_OPTIONS.multiFocus
    this.compactLabels = options.compactLabels ?? DEFAULT_TABLE_LENS_OPTIONS.compactLabels
    this.rowActionLabel = normalizeRowActionLabel(options.rowActionLabel)
    this.scaleMode = isScaleMode(options.scaleMode) ? options.scaleMode : DEFAULT_TABLE_LENS_OPTIONS.scaleMode
    this.clipPercentile = normalizeClipPercentile(options.clipPercentile)
    this.scaleScope = options.scaleScope === 'all' ? 'all' : DEFAULT_TABLE_LENS_OPTIONS.scaleScope
    this.labels = resolveTableLensLabels(options.labels)
    this.sort = options.sort ?? null
    this.filter = normalizeFilter(options.filter ?? EMPTY_FILTER)
    this.selectedRowId = options.selectedRowId ?? null
    this.focalRowIds = new Set(options.focalRowIds ?? [])

    if (this.selectedRowId && !this.rowById(this.selectedRowId)) {
      this.selectedRowId = null
    }
    for (const id of [...this.focalRowIds]) {
      if (!this.rowById(id)) this.focalRowIds.delete(id)
    }

    this.mount()
    this.render()
    this.emitFilterChange()
    if (this.selectedRowId) this.emitSelectionChange()
    if (this.focalRowIds.size) this.emitFocusChange()
  }

  private mount(): void {
    clearElement(this.container)
    this.container.classList.add('tl-viewer-host')
    this.container.dataset.tablelensInstance = this.instanceId
    this.container.setAttribute('data-tl-theme', this.theme)
    this.container.setAttribute('data-tl-compact-labels', this.compactLabels ? 'true' : 'false')

    this.root = el('div', {
      className: 'tl-root',
      attrs: {
        'data-tl-theme': this.theme,
        'data-tl-compact-labels': this.compactLabels ? 'true' : 'false',
        tabindex: '0',
        role: 'grid',
      },
    })

    this.toolbarEl = el('div', { className: 'tl-toolbar' })
  this.toolbarEl.hidden = !this.showToolbar

    this.searchInput = el('input', {
      className: 'tl-search',
      attrs: {
        type: 'search',
        placeholder: this.labels.searchPlaceholder,
        'aria-label': this.labels.searchAria,
      },
    }) as HTMLInputElement
    this.searchInput.value = this.filter.query ?? ''
    this.searchInput.addEventListener('input', () => {
      this.setFilter({ ...this.filter, query: this.searchInput.value })
    })

    this.anomaliesToggle = el('input', {
      attrs: { type: 'checkbox', id: `${this.instanceId}-anomalies` },
    }) as HTMLInputElement
    this.anomaliesToggle.checked = !!this.filter.anomaliesOnly
    this.anomaliesToggle.addEventListener('change', () => {
      this.setFilter({ ...this.filter, anomaliesOnly: this.anomaliesToggle.checked || undefined })
    })
    const anomaliesLabel = el('label', {
      attrs: { for: `${this.instanceId}-anomalies` },
      text: this.labels.anomaliesOnly,
    })

    this.modeBtn = el('button', {
      className: 'tl-mode-btn',
      attrs: { type: 'button' },
      text: this.mode === 'compact' ? this.labels.modeExpanded : this.labels.modeCompact,
    })
    this.modeBtn.addEventListener('click', () => {
      this.setMode(this.mode === 'compact' ? 'expanded' : 'compact')
    })

    this.groupFilterSelect = el('select', {
      className: 'tl-group-filter',
      attrs: { 'aria-label': this.labels.groupFilterAria },
    }) as HTMLSelectElement
    this.groupFilterSelect.hidden = !this.showGroupFilter
    const kindFilter = el('select', {
      className: 'tl-kind-filter',
      attrs: { 'aria-label': this.labels.kindFilterAria },
    })
    this.groupFilterSelect.addEventListener('change', () => {
      const v = this.groupFilterSelect.value
      this.setFilter({ ...this.filter, groups: v ? [v] : undefined })
    })
    kindFilter.addEventListener('change', () => {
      const v = kindFilter.value
      this.setFilter({ ...this.filter, kinds: v ? [v] : undefined })
    })

    this.scaleSelect = el('select', {
      className: 'tl-scale-select',
      attrs: { id: `${this.instanceId}-scale`, 'aria-label': this.labels.scaleLabel },
    }) as HTMLSelectElement
    this.scaleSelect.addEventListener('change', () => {
      this.applyToolbarScale(this.scaleSelect.value)
    })
    const scaleLabel = el('label', {
      className: 'tl-scale-label',
      attrs: { for: `${this.instanceId}-scale` },
      text: this.labels.scaleLabel,
    })
    this.scaleControl = el('div', { className: 'tl-scale-control' })
    this.scaleControl.append(scaleLabel, this.scaleSelect)

    this.toolbarEl.append(this.searchInput, this.groupFilterSelect)
    if (this.rangeFilter) this.toolbarEl.append(this.mountRangeFilter(this.rangeFilter))
    for (const config of this.valueFilterConfigs) {
      this.toolbarEl.append(this.mountValueFilter(config))
    }
    this.toolbarEl.append(
      kindFilter,
      anomaliesLabel,
      this.anomaliesToggle,
      this.scaleControl,
      this.modeBtn,
    )
    this.toolbarEl.dataset.tlGroupFilter = ''
    this.toolbarEl.dataset.tlKindFilter = ''

    const scroll = el('div', { className: 'tl-scroll' })
    this.headerEl = el('div', { className: 'tl-header-row', attrs: { role: 'row' } })
    this.bodyEl = el('div', { className: 'tl-body', attrs: { role: 'rowgroup' } })
    scroll.append(this.headerEl, this.bodyEl)

    this.emptyEl = el('div', { className: 'tl-empty', text: this.labels.emptyState })
    this.emptyEl.hidden = true

    this.root.append(this.toolbarEl, scroll, this.emptyEl)
    this.container.appendChild(this.root)

    this.root.addEventListener('keydown', this.keyHandler)
    this.boundContainer = true
  }

  attachDemoEventLog(target: HTMLElement): void {
    this.eventLogEl = target
  }

  private rowById(id: string): TableLensRow | undefined {
    return this.data.rows.find((r) => r.id === id)
  }

  private visibleRows(): TableLensRow[] {
    const filtered = filterRows(this.data.rows, this.filter)
    const valued = filterRowsByValueFilters(filtered, this.valueFilterState)
    const ranged = filterRowsByRange(valued, this.rangeMin, this.rangeMax, this.rangeFilter)
    return sortRows(ranged, this.data.columns, this.sort)
  }

  private mountValueFilter(config: TableLensValueFilter): HTMLSelectElement {
    const select = el('select', {
      className: 'tl-value-filter',
      attrs: {
        'aria-label': config.ariaLabel ?? config.allLabel,
        'data-column-id': config.columnId,
      },
    }) as HTMLSelectElement
    select.addEventListener('change', () => {
      this.setValueFilter(config.columnId, select.value || null)
    })
    this.valueFilterSelects.set(config.columnId, select)
    return select
  }

  private syncValueFilterUi(): void {
    for (const config of this.valueFilterConfigs) {
      const select = this.valueFilterSelects.get(config.columnId)
      if (!select) continue
      const options = collectValueFilterOptions(this.data.rows, config.columnId)
      const current = this.valueFilterState[config.columnId]
      if (current && !options.includes(current)) this.valueFilterState[config.columnId] = null
      const selected = this.valueFilterState[config.columnId]
      clearElement(select)
      select.appendChild(el('option', { attrs: { value: '' }, text: config.allLabel }))
      for (const value of options) {
        const opt = el('option', { attrs: { value }, text: value })
        if (selected === value) opt.selected = true
        select.appendChild(opt)
      }
      select.value = selected ?? ''
    }
  }

  private mountRangeFilter(config: NormalizedRangeFilter): HTMLElement {
    const wrap = el('div', {
      className: 'tl-range-filter',
      attrs: { role: 'group', 'aria-label': config.label },
    })
    wrap.appendChild(el('span', { className: 'tl-range-filter-label', text: config.label }))

    const slider = el('div', { className: 'tl-range-slider' })
    slider.appendChild(el('div', { className: 'tl-range-track', attrs: { 'aria-hidden': 'true' } }))
    const fill = el('div', { className: 'tl-range-fill', attrs: { 'aria-hidden': 'true' } })
    slider.appendChild(fill)

    const fromInput = el('input', {
      className: 'tl-range-input tl-range-input--from',
      attrs: {
        type: 'range',
        min: String(config.min),
        max: String(config.max),
        step: String(config.step),
        'aria-label': this.labels.rangeFromAria,
      },
    }) as HTMLInputElement
    const toInput = el('input', {
      className: 'tl-range-input tl-range-input--to',
      attrs: {
        type: 'range',
        min: String(config.min),
        max: String(config.max),
        step: String(config.step),
        'aria-label': this.labels.rangeToAria,
      },
    }) as HTMLInputElement
    fromInput.value = String(this.rangeMin)
    toInput.value = String(this.rangeMax)

    fromInput.addEventListener('input', () => {
      const nextFrom = Math.min(Number(fromInput.value), this.rangeMax)
      this.applyRangeFilter(nextFrom, this.rangeMax)
    })
    toInput.addEventListener('input', () => {
      const nextTo = Math.max(Number(toInput.value), this.rangeMin)
      this.applyRangeFilter(this.rangeMin, nextTo)
    })
    fromInput.addEventListener('pointerdown', () => this.raiseRangeThumb('from'))
    toInput.addEventListener('pointerdown', () => this.raiseRangeThumb('to'))

    slider.append(fromInput, toInput)
    const readout = el('span', {
      className: 'tl-range-readout',
      attrs: { 'aria-live': 'polite' },
      text: formatRangeReadout(this.rangeMin, this.rangeMax),
    })
    wrap.append(slider, readout)

    this.rangeFromInput = fromInput
    this.rangeToInput = toInput
    this.rangeFillEl = fill
    this.rangeReadoutEl = readout
    this.syncRangeFilterUi()
    return wrap
  }

  private raiseRangeThumb(which: 'from' | 'to'): void {
    if (!this.rangeFromInput || !this.rangeToInput) return
    this.rangeFromInput.style.zIndex = which === 'from' ? '5' : '3'
    this.rangeToInput.style.zIndex = which === 'to' ? '5' : '4'
  }

  private syncRangeFilterUi(): void {
    const config = this.rangeFilter
    if (!config || !this.rangeFromInput || !this.rangeToInput || !this.rangeFillEl || !this.rangeReadoutEl) return
    this.rangeFromInput.value = String(this.rangeMin)
    this.rangeToInput.value = String(this.rangeMax)
    this.rangeFromInput.setAttribute('aria-valuemin', String(config.min))
    this.rangeFromInput.setAttribute('aria-valuemax', String(this.rangeMax))
    this.rangeFromInput.setAttribute('aria-valuenow', String(this.rangeMin))
    this.rangeToInput.setAttribute('aria-valuemin', String(this.rangeMin))
    this.rangeToInput.setAttribute('aria-valuemax', String(config.max))
    this.rangeToInput.setAttribute('aria-valuenow', String(this.rangeMax))
    this.rangeReadoutEl.textContent = formatRangeReadout(this.rangeMin, this.rangeMax)

    const span = config.max - config.min
    const fromRatio = span === 0 ? 0 : (this.rangeMin - config.min) / span
    const toRatio = span === 0 ? 1 : (this.rangeMax - config.min) / span
    this.rangeFillEl.style.left = `calc(7px + (100% - 14px) * ${fromRatio})`
    this.rangeFillEl.style.width = `calc((100% - 14px) * ${Math.max(0, toRatio - fromRatio)})`

    const fromNearMax = this.rangeMin >= config.max - (span === 0 ? 0 : span * 0.5)
    this.rangeFromInput.style.zIndex = fromNearMax ? '5' : '3'
    this.rangeToInput.style.zIndex = fromNearMax ? '4' : '4'
  }

  private applyRangeFilter(nextMin: number, nextMax: number): void {
    this.assertAlive()
    const config = this.rangeFilter
    if (!config) return
    const [min, max] = clampRangePair(nextMin, nextMax, config)
    const unchanged = min === this.rangeMin && max === this.rangeMax
    this.rangeMin = min
    this.rangeMax = max
    this.syncRangeFilterUi()
    if (unchanged) return
    this.render()
    this.emit('rangeFilterChange', { min, max })
    this.emitFilterChange()
  }

  private scaleRows(visible: TableLensRow[]): TableLensRow[] {
    return this.scaleScope === 'all' ? this.data.rows : visible
  }

  private hasMetricColumns(): boolean {
    return this.data.columns.some((col) => col.type === 'metric')
  }

  private syncScaleControl(): void {
    const clipOptions: number[] = [...TOOLBAR_CLIP_PRESETS]
    if (!clipOptions.some((percentile) => percentile === this.clipPercentile)) {
      clipOptions.push(this.clipPercentile)
    }
    clipOptions.sort((a, b) => b - a)

    clearElement(this.scaleSelect)
    this.scaleSelect.append(el('option', { attrs: { value: 'linear' }, text: this.labels.scaleLinear }))
    for (const percentile of clipOptions) {
      this.scaleSelect.append(
        el('option', {
          attrs: { value: clipSelectValue(percentile) },
          text: formatClipPercentileLabel(percentile),
        }),
      )
    }
    this.scaleSelect.append(el('option', { attrs: { value: 'log' }, text: this.labels.scaleLog }))
    this.scaleSelect.value = this.scaleMode === 'clipped' ? clipSelectValue(this.clipPercentile) : this.scaleMode
    this.scaleControl.hidden = !this.hasMetricColumns()
  }

  private applyToolbarScale(value: string): void {
    if (value === 'linear' || value === 'log') {
      this.setScaleMode(value)
      return
    }
    if (!value.startsWith('clip:')) return
    const percentile = normalizeClipPercentile(Number(value.slice(5)))
    this.applyScale('clipped', percentile)
  }

  private emitScaleChange(): void {
    this.emit('scaleChange', { scaleMode: this.scaleMode, clipPercentile: this.clipPercentile })
  }

  private applyScale(mode: TableLensScaleMode, percentile: number): void {
    this.assertAlive()
    if (!isScaleMode(mode)) return
    const nextPercentile = normalizeClipPercentile(percentile)
    if (this.scaleMode === mode && this.clipPercentile === nextPercentile) return
    this.scaleMode = mode
    this.clipPercentile = nextPercentile
    this.render()
    this.emitScaleChange()
  }

  private rebuildColumnScales(visible: TableLensRow[]): void {
    this.columnScales.clear()
    const rows = this.scaleRows(visible)
    for (const col of this.data.columns) {
      if (col.type !== 'metric') continue
      this.columnScales.set(col.id, buildMetricScalePlan(col, rows, this.scaleMode, this.clipPercentile))
    }
  }

  private columnHasVisibleClippedRows(columnId: string, visible: TableLensRow[]): boolean {
    const plan = this.columnScales.get(columnId)
    if (!plan?.clipActive) return false
    return visible.some((row) => scaleMetricValue(metricValue(row, columnId), plan).clipped)
  }

  private isFocal(rowId: string): boolean {
    if (this.mode === 'expanded') return true
    return this.focalRowIds.has(rowId)
  }

  private render(): void {
    this.applyTheme()
    this.root.style.setProperty('--tl-col-count', String(this.data.columns.length))
    this.root.setAttribute('data-tl-scale-mode', this.scaleMode)
    this.container.setAttribute('data-tl-scale-mode', this.scaleMode)
    this.modeBtn.textContent = this.mode === 'compact' ? this.labels.modeExpanded : this.labels.modeCompact
    this.syncScaleControl()

    this.syncRangeFilterUi()
    this.syncValueFilterUi()
    const { groups, kinds } = collectCategories(this.data.rows)
    const groupSelect = this.groupFilterSelect
    const kindSelect = this.toolbarEl.querySelector('.tl-kind-filter') as HTMLSelectElement
    if (groupSelect) {
      groupSelect.hidden = !this.showGroupFilter
      clearElement(groupSelect)
      groupSelect.appendChild(el('option', { attrs: { value: '' }, text: this.labels.allGroups }))
      for (const g of groups) {
        const opt = el('option', { attrs: { value: g }, text: g })
        if (this.filter.groups?.includes(g)) opt.selected = true
        groupSelect.appendChild(opt)
      }
    }
    if (kindSelect) {
      clearElement(kindSelect)
      kindSelect.appendChild(el('option', { attrs: { value: '' }, text: this.labels.allKinds }))
      for (const k of kinds) {
        const opt = el('option', { attrs: { value: k }, text: k })
        if (this.filter.kinds?.includes(k)) opt.selected = true
        kindSelect.appendChild(opt)
      }
    }

    const rows = this.visibleRows()
    this.rebuildColumnScales(rows)

    clearElement(this.headerEl)
    const labelHead = el('div', {
      className: 'tl-header-cell tl-header-label',
      attrs: { title: this.labels.rowHeader },
      text: this.labels.rowHeader,
    })
    this.headerEl.appendChild(labelHead)
    for (const col of this.data.columns) {
      const plan = this.columnScales.get(col.id)
      const cue = this.headerScaleCue(col.id, rows)
      const title = cue ? `${col.label} — ${cue} scale` : col.label
      const cell = el('button', {
        className: 'tl-header-cell tl-header-metric',
        attrs: { type: 'button', 'data-column-id': col.id, title },
      })
      cell.appendChild(el('span', { className: 'tl-header-label-text', text: col.label }))
      if (cue) {
        cell.appendChild(el('span', { className: 'tl-scale-cue', attrs: { title }, text: cue }))
        cell.setAttribute('data-tl-scale', plan?.mode ?? this.scaleMode)
      }
      if (this.sort?.columnId === col.id) {
        cell.classList.add('tl-sorted')
        cell.setAttribute('aria-sort', this.sort.direction === 'asc' ? 'ascending' : 'descending')
        cell.appendChild(el('span', { className: 'tl-sort-indicator', text: this.sort.direction === 'asc' ? '↑' : '↓' }))
      }
      if (col.sortable === false) {
        cell.disabled = true
        cell.classList.add('tl-unsortable')
      } else {
        cell.addEventListener('click', () => this.onHeaderClick(col.id))
      }
      this.headerEl.appendChild(cell)
    }

    clearElement(this.bodyEl)
    this.emptyEl.hidden = rows.length > 0

    for (const row of rows) {
      this.bodyEl.appendChild(this.renderRow(row))
    }
  }

  private headerScaleCue(columnId: string, visible: TableLensRow[]): string | null {
    const plan = this.columnScales.get(columnId)
    if (!plan) return null
    if (plan.mode === 'log') return 'log'
    if (plan.mode === 'clipped' && this.columnHasVisibleClippedRows(columnId, visible)) {
      return formatClipPercentileLabel(plan.clipPercentile)
    }
    return null
  }

  private renderRow(row: TableLensRow): HTMLElement {
    const focal = this.isFocal(row.id)
    const selected = this.selectedRowId === row.id
    const rowEl = el('div', {
      className: `tl-row${focal ? ' tl-row--focal' : ' tl-row--compact'}${selected ? ' tl-row--selected' : ''}`,
      attrs: { role: 'row', 'data-row-id': row.id, tabindex: '-1' },
    })

    const labelCell = el('div', {
      className: 'tl-cell tl-cell--label',
      attrs: { role: 'gridcell', title: row.label },
    })
    if (focal) {
      const labelRow = el('div', { className: 'tl-focal-label-row' })
      labelRow.appendChild(el('span', { className: 'tl-label', attrs: { title: row.label }, text: row.label }))
      if (this.mode === 'compact') {
        const collapse = el('button', {
          className: 'tl-collapse-btn',
          attrs: { type: 'button', 'aria-label': this.labels.collapseRowAria, title: this.labels.collapseRowAria },
          text: '×',
        })
        collapse.addEventListener('click', (e) => {
          e.stopPropagation()
          this.collapseFocalRow(row.id)
        })
        labelRow.appendChild(collapse)
      }
      labelCell.appendChild(labelRow)
      const badges = el('div', { className: 'tl-badges' })
      if (row.group) {
        badges.appendChild(el('span', { className: 'tl-badge', attrs: { title: row.group }, text: row.group }))
      }
      if (row.kind) {
        badges.appendChild(
          el('span', { className: 'tl-badge tl-badge--kind', attrs: { title: row.kind }, text: row.kind }),
        )
      }
      if (badges.childNodes.length) labelCell.appendChild(badges)
      if (this.rowActionLabel) {
        const activate = el('button', {
          className: 'tl-activate-btn',
          attrs: { type: 'button', 'aria-label': `${this.rowActionLabel} ${row.label}` },
          text: this.rowActionLabel,
        })
        activate.addEventListener('click', (e) => {
          e.stopPropagation()
          this.emitRowActivate(row.id, 'button')
        })
        labelCell.appendChild(activate)
      }
    } else {
      const tick = el('span', { className: 'tl-compact-tick', attrs: { 'aria-hidden': 'true' } })
      tick.style.background = groupTickColor(row.group)
      labelCell.appendChild(tick)
      labelCell.appendChild(
        el('span', { className: 'tl-label-compact', attrs: { title: row.label }, text: row.label }),
      )
    }
    rowEl.appendChild(labelCell)
    rowEl.title = row.label

    for (const col of this.data.columns) {
      const cell = el('div', {
        className: 'tl-cell tl-cell--data',
        attrs: { role: 'gridcell', 'data-column-id': col.id },
      })
      if (col.type === 'metric') {
        const plan = this.columnScales.get(col.id) ?? buildMetricScalePlan(col, [row], this.scaleMode, this.clipPercentile)
        const value = metricValue(row, col.id)
        const scaled = scaleMetricValue(value, plan)
        const track = el('div', {
          className: `tl-bar-track${scaled.clipped ? ' tl-bar-track--clipped' : ''}`,
        })
        const bar = el('div', {
          className: `tl-bar-fill${scaled.clipped ? ' tl-bar-clipped' : ''}`,
        })
        if (col.accent) bar.style.setProperty('--tl-bar-accent', col.accent)
        bar.style.width = `${scaled.pct}%`
        if (scaled.clipped) {
          const clipTitle = clippedBarTitle(value, plan.cap, plan.clipPercentile)
          bar.setAttribute('data-tl-clipped', 'true')
          bar.setAttribute('title', clipTitle)
          cell.setAttribute('data-tl-clipped', 'true')
          cell.setAttribute('title', clipTitle)
        }
        track.appendChild(bar)
        cell.appendChild(track)
        if (focal) {
          const formatted =
            col.format?.(value) ?? (col.unit ? `${value} ${col.unit}` : String(value))
          cell.appendChild(
            el('span', { className: 'tl-metric-value', attrs: { title: formatted }, text: formatted }),
          )
        }
      } else {
        const raw = row.values?.[col.id]
        const text = raw == null ? '' : String(raw)
        if (focal || this.compactLabels) {
          cell.appendChild(el('span', { className: 'tl-text-value', attrs: { title: text }, text }))
        }
      }

      const rowAnomalies = row.anomalies?.filter((a) => !a.columnId || a.columnId === col.id) ?? []
      if (rowAnomalies.length) {
        const markers = el('div', { className: 'tl-anomaly-markers' })
        for (const a of rowAnomalies) {
          markers.appendChild(
            el('span', {
              className: `tl-anomaly-dot ${severityClass(a.severity)}`,
              attrs: { title: formatAnomaly(a) },
            }),
          )
        }
        cell.appendChild(markers)
        const anomalyTitle = rowAnomalies.map((a) => formatAnomaly(a)).join('; ')
        cell.title = cell.title ? `${cell.title}; ${anomalyTitle}` : anomalyTitle
      }
      rowEl.appendChild(cell)
    }

    if (focal && row.anomalies?.length) {
      const strip = el('div', { className: 'tl-row-anomalies' })
      for (const a of row.anomalies) {
        const item = el('div', { className: `tl-row-anomaly ${severityClass(a.severity)}` })
        item.appendChild(el('span', { className: `tl-anomaly-dot ${severityClass(a.severity)}` }))
        const text = formatAnomaly(a)
        item.appendChild(el('span', { className: 'tl-row-anomaly-text', attrs: { title: text }, text }))
        strip.appendChild(item)
      }
      rowEl.appendChild(strip)
    }

    rowEl.addEventListener('click', (e) => this.onRowClick(row.id, e))
    rowEl.addEventListener('dblclick', () => this.emitRowActivate(row.id, 'double-click'))
    return rowEl
  }

  private onHeaderClick(columnId: string): void {
    const col = this.data.columns.find((c) => c.id === columnId)
    if (!col) return
    const next = nextSortState(col, this.sort)
    this.setSort(next)
  }

  private onRowClick(rowId: string, e: MouseEvent): void {
    if (isInteractiveEventTarget(e.target)) return
    const multi = this.multiFocus && (e.metaKey || e.ctrlKey)
    if (multi) {
      if (this.focalRowIds.has(rowId)) this.focalRowIds.delete(rowId)
      else this.focalRowIds.add(rowId)
      this.selectedRowId = rowId
      this.emitFocusChange()
      this.emitSelectionChange()
      this.render()
      return
    }
    if (this.mode === 'compact' && this.focalRowIds.has(rowId)) {
      this.selectedRowId = rowId
      this.focalRowIds.delete(rowId)
      this.emitFocusChange()
      this.emitSelectionChange()
      this.render()
      this.focusRowEl(rowId)
      return
    }
    this.selectedRowId = rowId
    if (this.mode === 'compact') {
      this.focalRowIds.clear()
      this.focalRowIds.add(rowId)
      this.emitFocusChange()
    }
    this.emitSelectionChange()
    this.render()
    this.focusRowEl(rowId)
  }

  private collapseFocalRow(rowId: string): void {
    if (this.mode !== 'compact' || !this.focalRowIds.has(rowId)) return
    this.selectedRowId = rowId
    this.focalRowIds.delete(rowId)
    this.emitFocusChange()
    this.emitSelectionChange()
    this.render()
    this.focusRowEl(rowId)
    this.root.focus()
  }

  private collapseAllFocalRows(): void {
    if (this.mode !== 'compact' || this.focalRowIds.size === 0) return
    this.focalRowIds.clear()
    this.emitFocusChange()
    this.render()
    this.root.focus()
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (this.destroyed) return
    const rows = this.visibleRows()
    if (!rows.length) return
    const idx = rows.findIndex((r) => r.id === this.selectedRowId)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = rows[Math.min(rows.length - 1, idx < 0 ? 0 : idx + 1)]
      this.selectAndFocus(next.id)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = rows[Math.max(0, idx <= 0 ? 0 : idx - 1)]
      this.selectAndFocus(next.id)
    } else if (e.key === 'Enter' && this.selectedRowId) {
      e.preventDefault()
      this.emitRowActivate(this.selectedRowId, 'enter')
    } else if (e.key === 'Escape') {
      if (isInteractiveEventTarget(e.target) && !(e.target instanceof HTMLButtonElement)) return
      if (this.mode === 'compact' && this.focalRowIds.size) {
        e.preventDefault()
        this.collapseAllFocalRows()
      }
    }
  }

  private selectAndFocus(rowId: string): void {
    this.selectedRowId = rowId
    if (this.mode === 'compact') {
      this.focalRowIds.clear()
      this.focalRowIds.add(rowId)
      this.emitFocusChange()
    }
    this.emitSelectionChange()
    this.render()
    this.focusRowEl(rowId)
  }

  private focusRowEl(rowId: string): void {
    const row = this.bodyEl.querySelector(`[data-row-id="${CSS.escape(rowId)}"]`) as HTMLElement | null
    row?.scrollIntoView({ block: 'nearest' })
  }

  private emit<K extends keyof TableLensEventMap>(type: K, payload: TableLensEventMap[K]): void {
    const set = this.listeners.get(type)
    if (set) {
      for (const fn of set) (fn as EventHandler<K>)(payload)
    }
    if (this.eventLogEl) {
      const line = el('div', { className: 'tl-log-line', text: `${type}: ${JSON.stringify(payload)}` })
      this.eventLogEl.appendChild(line)
    }
  }

  on<K extends keyof TableLensEventMap>(type: K, fn: EventHandler<K>): () => void {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set())
    this.listeners.get(type)!.add(fn as EventHandler<keyof TableLensEventMap>)
    return () => this.off(type, fn)
  }

  off<K extends keyof TableLensEventMap>(type: K, fn: EventHandler<K>): void {
    this.listeners.get(type)?.delete(fn as EventHandler<keyof TableLensEventMap>)
  }

  private assertAlive(): void {
    if (this.destroyed) throw new TableLensError('DESTROYED')
  }

  private emitSelectionChange(): void {
    const row = this.selectedRowId ? this.rowById(this.selectedRowId) ?? null : null
    this.emit('selectionChange', { rowId: this.selectedRowId, row })
  }

  private emitFocusChange(): void {
    this.emit('focusChange', { focalRowIds: this.getFocalRowIds() })
  }

  private emitFilterChange(): void {
    const visible = this.visibleRows()
    this.emit('filterChange', {
      filter: { ...this.filter },
      visibleCount: visible.length,
      totalCount: this.data.rows.length,
    })
  }

  private emitRowActivate(rowId: string, trigger: 'double-click' | 'enter' | 'button'): void {
    const row = this.rowById(rowId)
    if (!row) return
    this.emit('rowActivate', { rowId, row, trigger })
  }

  getFocalRowIds(): string[] {
    return [...this.focalRowIds].sort()
  }

  getSelection(): string | null {
    return this.selectedRowId
  }

  getSort(): TableLensSortState | null {
    return this.sort ? { ...this.sort } : null
  }

  getFilter(): TableLensFilterState {
    return { ...this.filter }
  }

  getRangeFilter(): [number, number] | null {
    if (!this.rangeFilter) return null
    return [this.rangeMin, this.rangeMax]
  }

  getValueFilters(): Record<string, string | null> {
    return { ...this.valueFilterState }
  }

  getVisibleRowCount(): number {
    return this.visibleRows().length
  }

  getTotalRowCount(): number {
    return this.data.rows.length
  }

  getMode(): TableLensMode {
    return this.mode
  }

  getTheme(): TableLensThemeName {
    return this.theme
  }

  getScaleMode(): TableLensScaleMode {
    return this.scaleMode
  }

  getClipPercentile(): number {
    return this.clipPercentile
  }

  getScaleScope(): TableLensScaleScope {
    return this.scaleScope
  }

  getDiagnostics(): TableLensDiagnostics {
    const visible = this.visibleRows()
    return {
      instanceId: this.instanceId,
      theme: this.theme,
      mode: this.mode,
      sort: this.getSort(),
      filter: this.getFilter(),
      selectedRowId: this.selectedRowId,
      focalRowIds: this.getFocalRowIds(),
      visibleCount: visible.length,
      totalCount: this.data.rows.length,
      scaleMode: this.scaleMode,
      clipPercentile: this.clipPercentile,
      scaleScope: this.scaleScope,
    }
  }

  setData(data: TableLensDataset): void {
    this.assertAlive()
    this.data = validateTableLensData(data)
    if (this.selectedRowId && !this.rowById(this.selectedRowId)) this.selectedRowId = null
    for (const id of [...this.focalRowIds]) {
      if (!this.rowById(id)) this.focalRowIds.delete(id)
    }
    this.render()
    this.emitFilterChange()
    this.emitSelectionChange()
    this.emitFocusChange()
  }

  setSort(sort: TableLensSortState | null): void {
    this.assertAlive()
    this.sort = sort ? { ...sort } : null
    this.render()
    this.emit('sortChange', { sort: this.getSort() })
    this.emitFilterChange()
  }

  setFilter(filter: TableLensFilterState): void {
    this.assertAlive()
    this.filter = normalizeFilter(filter)
    this.searchInput.value = this.filter.query ?? ''
    this.anomaliesToggle.checked = !!this.filter.anomaliesOnly
    this.render()
    this.emitFilterChange()
  }

  setRangeFilter(min: number, max: number): void {
    this.applyRangeFilter(min, max)
  }

  setValueFilter(columnId: string, value: string | null): void {
    this.assertAlive()
    if (!this.valueFilterConfigs.some((config) => config.columnId === columnId)) return
    const next = value && value.trim() ? value.trim() : null
    if (this.valueFilterState[columnId] === next) {
      this.syncValueFilterUi()
      return
    }
    this.valueFilterState[columnId] = next
    this.render()
    this.emitFilterChange()
  }

  setMode(mode: TableLensMode): void {
    this.assertAlive()
    if (this.mode === mode) return
    this.mode = mode
    this.modeBtn.textContent = mode === 'compact' ? this.labels.modeExpanded : this.labels.modeCompact
    if (mode === 'expanded') {
      /* focal set ignored visually */
    }
    this.render()
    this.emit('modeChange', { mode })
  }

  setScaleMode(mode: TableLensScaleMode): void {
    this.applyScale(mode, this.clipPercentile)
  }

  setClipPercentile(percentile: number): void {
    this.applyScale(this.scaleMode, percentile)
  }

  setTheme(theme: TableLensThemeName): void {
    this.assertAlive()
    this.theme = theme
    this.applyTheme()
    this.render()
  }

  private applyTheme(): void {
    this.root.setAttribute('data-tl-theme', this.theme)
    this.root.setAttribute('data-tl-compact-labels', this.compactLabels ? 'true' : 'false')
    this.container.setAttribute('data-tl-theme', this.theme)
    this.container.setAttribute('data-tl-compact-labels', this.compactLabels ? 'true' : 'false')
  }

  focusRow(rowId: string, opts?: { pin?: boolean }): void {
    this.assertAlive()
    if (!this.rowById(rowId)) return
    this.selectedRowId = rowId
    if (opts?.pin || this.multiFocus) {
      this.focalRowIds.add(rowId)
    } else {
      this.focalRowIds.clear()
      this.focalRowIds.add(rowId)
    }
    this.emitFocusChange()
    this.emitSelectionChange()
    this.render()
    this.focusRowEl(rowId)
  }

  clearFocalRows(): void {
    this.assertAlive()
    this.focalRowIds.clear()
    this.emitFocusChange()
    this.render()
  }

  destroy(): void {
    if (this.destroyed) return
    this.destroyed = true
    if (this.boundContainer) {
      this.root.removeEventListener('keydown', this.keyHandler)
    }
    delete this.container.dataset.tablelensInstance
    this.container.removeAttribute('data-tl-theme')
    this.container.removeAttribute('data-tl-scale-mode')
    this.container.classList.remove('tl-viewer-host')
    clearElement(this.container)
    this.listeners.clear()
    this.emit('destroyed', undefined)
  }
}