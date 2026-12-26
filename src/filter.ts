import type { TableLensFilterState, TableLensRow } from './types.js'

export const EMPTY_FILTER: TableLensFilterState = {}

export function normalizeFilter(filter: TableLensFilterState | undefined): TableLensFilterState {
  return {
    query: filter?.query?.trim() || undefined,
    groups: filter?.groups?.length ? [...filter.groups] : undefined,
    kinds: filter?.kinds?.length ? [...filter.kinds] : undefined,
    anomaliesOnly: filter?.anomaliesOnly || undefined,
  }
}

function rowMatchesQuery(row: TableLensRow, query: string): boolean {
  const q = query.toLowerCase()
  if (row.label.toLowerCase().includes(q)) return true
  if (row.group?.toLowerCase().includes(q)) return true
  if (row.kind?.toLowerCase().includes(q)) return true
  if (row.values) {
    for (const v of Object.values(row.values)) {
      if (v != null && String(v).toLowerCase().includes(q)) return true
    }
  }
  return false
}

export function filterRows(rows: TableLensRow[], filter: TableLensFilterState): TableLensRow[] {
  const f = normalizeFilter(filter)
  return rows.filter((row) => {
    if (f.anomaliesOnly && (!row.anomalies || row.anomalies.length === 0)) return false
    if (f.groups?.length && (!row.group || !f.groups.includes(row.group))) return false
    if (f.kinds?.length && (!row.kind || !f.kinds.includes(row.kind))) return false
    if (f.query && !rowMatchesQuery(row, f.query)) return false
    return true
  })
}

export function collectCategories(rows: TableLensRow[]): { groups: string[]; kinds: string[] } {
  const groups = new Set<string>()
  const kinds = new Set<string>()
  for (const row of rows) {
    if (row.group) groups.add(row.group)
    if (row.kind) kinds.add(row.kind)
  }
  return {
    groups: [...groups].sort(),
    kinds: [...kinds].sort(),
  }
}

export function valueFilterText(row: TableLensRow, columnId: string): string | null {
  const raw = row.values?.[columnId]
  if (raw == null) return null
  const text = String(raw).trim()
  return text ? text : null
}

export function collectValueFilterOptions(rows: TableLensRow[], columnId: string): string[] {
  const values = new Set<string>()
  for (const row of rows) {
    const text = valueFilterText(row, columnId)
    if (text) values.add(text)
  }
  return [...values].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
}

export function filterRowsByValueFilters(
  rows: TableLensRow[],
  valueFilters: Record<string, string | null>,
): TableLensRow[] {
  const active = Object.entries(valueFilters).filter((entry): entry is [string, string] => !!entry[1])
  if (!active.length) return rows
  return rows.filter((row) =>
    active.every(([columnId, value]) => valueFilterText(row, columnId) === value),
  )
}