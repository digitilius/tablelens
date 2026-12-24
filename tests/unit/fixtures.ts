import type { TableLensDataset } from '@digitilius/tablelens'

export const sampleData: TableLensDataset = {
  columns: [
    { id: 'score', label: 'Score', type: 'metric', max: 100 },
    { id: 'name', label: 'Name', type: 'text' },
    { id: 'tier', label: 'Tier', type: 'category' },
  ],
  rows: [
    {
      id: 'r1',
      label: 'Alpha',
      group: 'g1',
      kind: 'api',
      metrics: { score: 90 },
      values: { name: 'Alpha svc', tier: 'gold' },
      anomalies: [{ code: 'HIGH', severity: 'warning' }],
    },
    {
      id: 'r2',
      label: 'Beta',
      group: 'g2',
      kind: 'worker',
      metrics: { score: 40 },
      values: { name: 'Beta svc', tier: 'silver' },
    },
    {
      id: 'r3',
      label: 'Gamma',
      group: 'g1',
      kind: 'cron',
      metrics: { score: 70 },
      values: { name: 'Gamma svc', tier: 'bronze' },
    },
  ],
}