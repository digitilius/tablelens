import { TableLensViewer, type TableLensThemeName } from '@digitilius/tablelens'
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

const viewer = new TableLensViewer({
  container: root,
  data: toTableLensData(SHOWCASE_DATASETS[currentId]),
  multiFocus: true,
  rowActionLabel: 'Open',
})
viewer.attachDemoEventLog(log)

function applyDataset(id: ShowcaseDatasetId, updateUrl: boolean): void {
  const dataset = SHOWCASE_DATASETS[id]
  currentId = id
  datasetSelect.value = id
  subtitleEl.textContent = `${dataset.title} — ${dataset.rows.length} rows — ${dataset.source.name}`
  attributionEl.textContent = dataset.attribution
  document.body.dataset.dataset = id
  document.title = `TableLens Showcase — ${dataset.title}`
  viewer.setSort(null)
  viewer.setFilter({})
  viewer.setData(toTableLensData(dataset))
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
function applyShowcaseTheme(theme: TableLensThemeName): void {
  viewer.setTheme(theme)
  document.body.dataset.theme = theme
}

themeSelect.value = 'light'
document.body.dataset.theme = 'light'
themeSelect.addEventListener('change', () => {
  applyShowcaseTheme(themeSelect.value as TableLensThemeName)
})

for (const event of [
  'selectionChange',
  'rowActivate',
  'focusChange',
  'sortChange',
  'filterChange',
  'modeChange',
  'scaleChange',
] as const) {
  viewer.on(event, (payload) => {
    console.log(event, payload)
  })
}

document.body.dataset.demoReady = '1'
