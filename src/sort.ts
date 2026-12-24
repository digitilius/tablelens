import type { TableLensColumn, TableLensRow, TableLensSortState } from './types.js'
import { indexColumns } from './validate.js'

export function nextSortState(
  column: TableLensColumn,
  current: TableLensSortState | null,
): TableLensSortState | null {
  const sortable = column.sortable !== false
  if (!sortable) return current

  if (!current || current.columnId !== column.id) {
    if (column.type === 'metric') {
      return { columnId: column.id, direction: 'desc' }
    }
    return { columnId: column.id, direction: 'asc' }
  }

  if (column.type === 'metric') {
    if (current.direction === 'desc') return { columnId: column.id, direction: 'asc' }
    return null
  }
  if (current.direction === 'asc') return { columnId: column.id, direction: 'desc' }
  return null
}

export function sortRows(
  rows: TableLensRow[],
  columns: TableLensColumn[],
  sort: TableLensSortState | null,
): TableLensRow[] {
  if (!sort) return [...rows]
  const colMap = indexColumns(columns)
  const col = colMap.get(sort.columnId)
  if (!col) return [...rows]

  const dir = sort.direction === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    let cmp = 0
    if (col.type === 'metric') {
      const av = a.metrics[col.id] ?? 0
      const bv = b.metrics[col.id] ?? 0
      cmp = av < bv ? -1 : av > bv ? 1 : 0
    } else {
      const av = String(a.values?.[col.id] ?? '')
      const bv = String(b.values?.[col.id] ?? '')
      cmp = av.localeCompare(bv, undefined, { sensitivity: 'base' })
    }
    if (cmp !== 0) return cmp * dir
    const labelCmp = a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })
    if (labelCmp !== 0) return labelCmp
    return a.id.localeCompare(b.id)
  })
}