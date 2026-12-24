import type { TableLensDataset } from '@digitilius/tablelens'

const GROUPS = ['platform', 'billing', 'identity', 'data', 'edge'] as const
const KINDS = ['api', 'worker', 'cron', 'gateway', 'cache'] as const
const TEAMS = ['core', 'infra', 'product', 'growth', 'security'] as const

function pseudoRandom(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

export function buildShowcaseDataset(): TableLensDataset {
  const rows: TableLensDataset['rows'] = []
  for (let i = 0; i < 150; i++) {
    const id = `svc-${String(i + 1).padStart(3, '0')}`
    const group = GROUPS[i % GROUPS.length]
    const kind = KINDS[(i * 3) % KINDS.length]
    const latency = Math.round(20 + pseudoRandom(i) * 280)
    const errors = Math.round(pseudoRandom(i + 7) * 40)
    const cpu = Math.round(10 + pseudoRandom(i + 13) * 90)
    const mem = Math.round(128 + pseudoRandom(i + 19) * 896)
    const rps = Math.round(50 + pseudoRandom(i + 23) * 2500)
    const anomalies =
      errors > 25
        ? [
            {
              code: 'ERROR_RATE_HIGH',
              detail: '5xx rate above SLO',
              observed: errors,
              threshold: 25,
              severity: 'critical' as const,
              columnId: 'errors',
            },
          ]
        : latency > 220
          ? [
              {
                code: 'LATENCY_P99',
                detail: 'p99 latency elevated',
                observed: latency,
                threshold: 220,
                severity: 'warning' as const,
                columnId: 'latency',
              },
            ]
          : cpu > 85
            ? [
                {
                  code: 'CPU_SATURATION',
                  severity: 'info' as const,
                  columnId: 'cpu',
                },
              ]
            : undefined

    rows.push({
      id,
      label: `service-${group}-${kind}-${i + 1}`,
      group,
      kind,
      metrics: { latency, errors, cpu, mem, rps },
      values: { team: TEAMS[i % TEAMS.length], region: i % 2 === 0 ? 'us-east' : 'eu-west' },
      anomalies,
    })
  }

  return {
    columns: [
      { id: 'latency', label: 'Latency (ms)', type: 'metric', unit: 'ms', max: 300, accent: '#0ea5e9' },
      { id: 'errors', label: 'Errors/min', type: 'metric', max: 40, accent: '#dc2626' },
      { id: 'cpu', label: 'CPU %', type: 'metric', max: 100, accent: '#8b5cf6' },
      { id: 'mem', label: 'Memory MB', type: 'metric', max: 1024, accent: '#22c55e' },
      { id: 'rps', label: 'RPS', type: 'metric', max: 3000, accent: '#f59e0b' },
      { id: 'team', label: 'Team', type: 'category', width: '80px' },
      { id: 'region', label: 'Region', type: 'text', width: '96px' },
    ],
    rows,
  }
}