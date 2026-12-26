import { DEFAULT_TABLE_LENS_LABELS, type TableLensLabels } from './types.js'

export function resolveTableLensLabels(partial?: Partial<TableLensLabels>): TableLensLabels {
  if (!partial) return { ...DEFAULT_TABLE_LENS_LABELS }
  const resolved = { ...DEFAULT_TABLE_LENS_LABELS }
  for (const key of Object.keys(DEFAULT_TABLE_LENS_LABELS) as (keyof TableLensLabels)[]) {
    const value = partial[key]
    if (typeof value === 'string') resolved[key] = value
  }
  return resolved
}
