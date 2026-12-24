export const QUICK_START_SNIPPET = `import { TableLensViewer, validateTableLensData } from '@digitilius/tablelens'
import '@digitilius/tablelens/style.css'

const data = validateTableLensData({
  columns: [
    { id: 'latency', label: 'Latency', type: 'metric', unit: 'ms' },
    { id: 'team', label: 'Team', type: 'category' },
  ],
  rows: [
    { id: 'a', label: 'API', metrics: { latency: 42 }, values: { team: 'Core' } },
  ],
})

const viewer = new TableLensViewer({
  container: document.getElementById('app')!,
  data,
})
` as const

export const QUICK_START_INSTALL = 'npm install @digitilius/tablelens'
