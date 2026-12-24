import { TableLensViewer, type TableLensThemeName } from '@digitilius/tablelens'
import '@digitilius/tablelens/style.css'
import { buildShowcaseDataset } from './dataset.js'

const root = document.getElementById('viewer')!
const log = document.getElementById('event-log')!
const themeSelect = document.getElementById('theme') as HTMLSelectElement

const data = buildShowcaseDataset()
const viewer = new TableLensViewer({
  container: root,
  data,
  multiFocus: true,
})
viewer.attachDemoEventLog(log)

const themes: TableLensThemeName[] = ['light', 'dark', 'minimal']
for (const t of themes) {
  const opt = document.createElement('option')
  opt.value = t
  opt.textContent = t
  themeSelect.appendChild(opt)
}
themeSelect.addEventListener('change', () => {
  viewer.setTheme(themeSelect.value as TableLensThemeName)
})

for (const event of [
  'selectionChange',
  'rowActivate',
  'focusChange',
  'sortChange',
  'filterChange',
  'modeChange',
] as const) {
  viewer.on(event, (payload) => {
    console.log(event, payload)
  })
}

document.body.dataset.demoReady = '1'