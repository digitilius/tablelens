import { TableLensError } from './errors.js'
import type { TableLensDataset, TableLensColumn } from './types.js'

export function validateTableLensData(data: TableLensDataset): TableLensDataset {
  if (!data || !Array.isArray(data.columns) || !Array.isArray(data.rows)) {
    throw new TableLensError('INVALID_DATA', 'columns and rows are required arrays')
  }
  if (data.columns.length === 0) {
    throw new TableLensError('INVALID_DATA', 'at least one column is required')
  }

  const columnIds = new Set<string>()
  for (const col of data.columns) {
    if (!col?.id || typeof col.id !== 'string') {
      throw new TableLensError('INVALID_DATA', 'column id must be a non-empty string')
    }
    if (columnIds.has(col.id)) {
      throw new TableLensError('DUPLICATE_COLUMN_ID', col.id)
    }
    columnIds.add(col.id)
    if (!col.label || typeof col.label !== 'string') {
      throw new TableLensError('INVALID_DATA', `column ${col.id} requires a label`)
    }
    const colType = (col as { type?: string }).type
    if (colType !== 'metric' && colType !== 'text' && colType !== 'category') {
      throw new TableLensError('INVALID_DATA', `column ${col.id} has invalid type`)
    }
  }

  const rowIds = new Set<string>()
  for (const row of data.rows) {
    if (!row?.id || typeof row.id !== 'string') {
      throw new TableLensError('INVALID_DATA', 'row id must be a non-empty string')
    }
    if (rowIds.has(row.id)) {
      throw new TableLensError('DUPLICATE_ROW_ID', row.id)
    }
    rowIds.add(row.id)
    if (!row.label || typeof row.label !== 'string') {
      throw new TableLensError('INVALID_DATA', `row ${row.id} requires a label`)
    }
    if (!row.metrics || typeof row.metrics !== 'object') {
      throw new TableLensError('INVALID_DATA', `row ${row.id} requires metrics object`)
    }
    for (const key of Object.keys(row.metrics)) {
      if (!columnIds.has(key)) {
        throw new TableLensError('UNKNOWN_COLUMN', key)
      }
      const col = data.columns.find((c) => c.id === key)!
      if (col.type !== 'metric') {
        throw new TableLensError('UNKNOWN_COLUMN', key)
      }
      const v = row.metrics[key]
      if (typeof v !== 'number' || !Number.isFinite(v)) {
        throw new TableLensError('INVALID_DATA', `row ${row.id} metric ${key} must be a finite number`)
      }
    }
    if (row.values) {
      for (const key of Object.keys(row.values)) {
        if (!columnIds.has(key)) {
          throw new TableLensError('UNKNOWN_COLUMN', key)
        }
      }
    }
    if (row.anomalies) {
      for (const a of row.anomalies) {
        if (a.columnId && !columnIds.has(a.columnId)) {
          throw new TableLensError('UNKNOWN_COLUMN', a.columnId)
        }
      }
    }
  }

  return data
}

export function indexColumns(columns: TableLensColumn[]): Map<string, TableLensColumn> {
  return new Map(columns.map((c) => [c.id, c]))
}

export function computeMetricMax(data: TableLensDataset, columnId: string, columnMax?: number): number {
  if (columnMax !== undefined && columnMax > 0) return columnMax
  let max = 0
  for (const row of data.rows) {
    const v = row.metrics[columnId]
    if (v !== undefined && v > max) max = v
  }
  return max > 0 ? max : 1
}