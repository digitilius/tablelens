import type { TableLensDataset } from '@digitilius/tablelens'
import { buildShowcaseDataset } from './dataset.js'
import f1Drivers from './data/f1-drivers.json'
import jmixMetrics from './data/jmix-metrics.json'

export type ShowcaseDatasetId = 'f1' | 'jmix' | 'synthetic'

export interface ShowcaseSource {
  name: string
  url: string
  snapshotDate: string
  release?: string
  commitSha?: string
  license?: string
}

export interface ShowcaseDatasetFile extends TableLensDataset {
  id: ShowcaseDatasetId
  title: string
  subtitle: string
  attribution: string
  source: ShowcaseSource
}

function asShowcase(data: unknown, fallbackId: ShowcaseDatasetId): ShowcaseDatasetFile {
  const file = data as ShowcaseDatasetFile
  if (!file?.columns || !file?.rows) {
    throw new Error(`Invalid showcase dataset: ${fallbackId}`)
  }
  return file
}

const syntheticBase = buildShowcaseDataset()

export const SHOWCASE_DATASETS: Record<ShowcaseDatasetId, ShowcaseDatasetFile> = {
  f1: asShowcase(f1Drivers, 'f1'),
  jmix: asShowcase(jmixMetrics, 'jmix'),
  synthetic: {
    id: 'synthetic',
    title: 'Synthetic services',
    subtitle: `${syntheticBase.rows.length}-row generic software metrics dataset with anomalies`,
    attribution: 'Synthetic demo data generated locally for TableLens; not a real-world source.',
    source: {
      name: 'TableLens synthetic generator',
      url: 'https://github.com/digitilius/tablelens',
      snapshotDate: '2026-12-24',
    },
    columns: syntheticBase.columns,
    rows: syntheticBase.rows,
  },
}

export const DATASET_ORDER: ShowcaseDatasetId[] = ['f1', 'jmix', 'synthetic']

export function isShowcaseDatasetId(value: string | null): value is ShowcaseDatasetId {
  return value === 'f1' || value === 'jmix' || value === 'synthetic'
}

export function resolveDatasetId(search: string): ShowcaseDatasetId {
  const param = new URLSearchParams(search).get('dataset')
  return isShowcaseDatasetId(param) ? param : 'f1'
}

export function toTableLensData(dataset: ShowcaseDatasetFile): TableLensDataset {
  return { columns: dataset.columns, rows: dataset.rows }
}
