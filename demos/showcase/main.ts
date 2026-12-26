import {
  TableLensViewer,
  type TableLensLabels,
  type TableLensRangeFilter,
  type TableLensRow,
  type TableLensThemeName,
  type TableLensValueFilter,
  type TableLensViewerOptions,
} from '@digitilius/tablelens'
import '@digitilius/tablelens/style.css'
import {
  DATASET_ORDER,
  SHOWCASE_DATASETS,
  resolveDatasetId,
  toTableLensData,
  type ShowcaseDatasetId,
} from './datasets.js'
import './showcase.css'

const root = document.getElementById('viewer')!
const log = document.getElementById('event-log')!
const themeSelect = document.getElementById('theme') as HTMLSelectElement
const datasetSelect = document.getElementById('dataset') as HTMLSelectElement
const subtitleEl = document.getElementById('dataset-subtitle')!
const attributionEl = document.getElementById('dataset-attribution')!

let currentId: ShowcaseDatasetId = resolveDatasetId(window.location.search)
let theme: TableLensThemeName = 'light'

function f1CareerRange(row: TableLensRow): [number, number] | null {
  const first = row.metadata?.firstYear
  const last = row.metadata?.lastYear
  if (typeof first !== 'number' || typeof last !== 'number') return null
  if (!Number.isFinite(first) || !Number.isFinite(last)) return null
  return first <= last ? [first, last] : [last, first]
}

function f1RangeFilter(id: ShowcaseDatasetId): TableLensRangeFilter | undefined {
  if (id !== 'f1') return undefined
  const data = toTableLensData(SHOWCASE_DATASETS.f1)
  let min = Infinity
  let max = -Infinity
  for (const row of data.rows) {
    const range = f1CareerRange(row)
    if (!range) continue
    min = Math.min(min, range[0])
    max = Math.max(max, range[1])
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) return undefined
  return { label: 'Years', min, max, getRange: f1CareerRange }
}

function f1ValueFilters(id: ShowcaseDatasetId): TableLensValueFilter[] | undefined {
  if (id !== 'f1') return undefined
  return [{ columnId: 'constructor', allLabel: 'All teams', ariaLabel: 'Filter by team' }]
}

function f1Labels(id: ShowcaseDatasetId): Partial<TableLensLabels> | undefined {
  if (id !== 'f1') return undefined
  return {
    rowHeader: 'Driver',
    allKinds: 'All nationalities',
    kindFilterAria: 'Filter by nationality',
  }
}

function viewerOptions(id: ShowcaseDatasetId): TableLensViewerOptions {
  const rangeFilter = f1RangeFilter(id)
  return {
    container: root,
    data: toTableLensData(SHOWCASE_DATASETS[id]),
    theme,
    multiFocus: true,
    rowActionLabel: 'Open',
    showGroupFilter: rangeFilter ? false : true,
    rangeFilter,
    valueFilters: f1ValueFilters(id),
    labels: f1Labels(id),
  }
}

let viewer: TableLensViewer

function bindViewerEvents(instance: TableLensViewer): void {
  for (const event of [
    'selectionChange',
    'rowActivate',
    'focusChange',
    'sortChange',
    'filterChange',
    'rangeFilterChange',
    'modeChange',
    'scaleChange',
  ] as const) {
    instance.on(event, (payload) => {
      console.log(event, payload)
    })
  }
}

function applyDataset(id: ShowcaseDatasetId, updateUrl: boolean): void {
  const dataset = SHOWCASE_DATASETS[id]
  currentId = id
  datasetSelect.value = id
  subtitleEl.textContent = `${dataset.title} — ${dataset.rows.length} rows — ${dataset.source.name}`
  attributionEl.textContent = dataset.attribution
  document.body.dataset.dataset = id
  document.title = `TableLens Showcase — ${dataset.title}`
  viewer?.destroy()
  log.replaceChildren()
  viewer = new TableLensViewer(viewerOptions(id))
  viewer.attachDemoEventLog(log)
  bindViewerEvents(viewer)
  if (updateUrl) {
    const url = new URL(window.location.href)
    url.searchParams.set('dataset', id)
    window.history.replaceState({}, '', url)
  }
}

for (const id of DATASET_ORDER) {
  const opt = document.createElement('option')
  opt.value = id
  opt.textContent = SHOWCASE_DATASETS[id].title
  datasetSelect.appendChild(opt)
}

datasetSelect.addEventListener('change', () => {
  applyDataset(datasetSelect.value as ShowcaseDatasetId, true)
})

applyDataset(currentId, false)

const themes: TableLensThemeName[] = ['light', 'dark', 'minimal']
for (const t of themes) {
  const opt = document.createElement('option')
  opt.value = t
  opt.textContent = t
  themeSelect.appendChild(opt)
}
function applyShowcaseTheme(next: TableLensThemeName): void {
  theme = next
  viewer.setTheme(next)
  document.body.dataset.theme = next
}

themeSelect.value = 'light'
document.body.dataset.theme = 'light'
themeSelect.addEventListener('change', () => {
  applyShowcaseTheme(themeSelect.value as TableLensThemeName)
})

document.body.dataset.demoReady = '1'
