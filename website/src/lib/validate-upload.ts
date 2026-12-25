import { TableLensError, validateTableLensData, type TableLensDataset } from '@digitilius/tablelens'

export type UploadedDatasetResult =
  | { ok: true; data: TableLensDataset }
  | { ok: false; error: string }

export function parseDatasetText(text: string): UploadedDatasetResult {
  const trimmed = text.trim()
  if (!trimmed) {
    return { ok: false, error: 'Paste a TableLensDataset JSON object with columns and rows.' }
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON'
    return { ok: false, error: `JSON parse error: ${message}` }
  }
  return validateUploadedDataset(parsed)
}

export function validateUploadedDataset(raw: unknown): UploadedDatasetResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Dataset must be a JSON object with columns and rows arrays.' }
  }
  const file = raw as { columns?: unknown; rows?: unknown }
  try {
    const data = validateTableLensData({
      columns: file.columns as TableLensDataset['columns'],
      rows: file.rows as TableLensDataset['rows'],
    })
    return { ok: true, data }
  } catch (err) {
    if (err instanceof TableLensError) {
      return { ok: false, error: `${err.code}: ${err.message}` }
    }
    const message = err instanceof Error ? err.message : 'Invalid TableLens dataset'
    return { ok: false, error: message }
  }
}
