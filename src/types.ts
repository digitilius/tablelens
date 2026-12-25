export type TableLensMode = 'compact' | 'expanded'
export type TableLensThemeName = 'light' | 'dark' | 'minimal'

export interface TableLensAnomaly {
  code: string
  detail?: string
  observed?: number
  threshold?: number
  severity?: 'info' | 'warning' | 'critical'
  columnId?: string
}

export interface TableLensRow {
  id: string
  label: string
  group?: string
  kind?: string
  metrics: Record<string, number>
  values?: Record<string, string | number | null | undefined>
  anomalies?: TableLensAnomaly[]
  metadata?: Record<string, unknown>
}

export type TableLensColumnBase = {
  id: string
  label: string
  sortable?: boolean
}

export type TableLensMetricColumn = TableLensColumnBase & {
  type: 'metric'
  max?: number
  unit?: string
  format?: (value: number) => string
  accent?: string
}

export type TableLensTextColumn = TableLensColumnBase & {
  type: 'text'
  width?: string
}

export type TableLensCategoryColumn = TableLensColumnBase & {
  type: 'category'
  width?: string
}

export type TableLensColumn = TableLensMetricColumn | TableLensTextColumn | TableLensCategoryColumn

export interface TableLensDataset {
  columns: TableLensColumn[]
  rows: TableLensRow[]
}

export interface TableLensSortState {
  columnId: string
  direction: 'asc' | 'desc'
}

export interface TableLensFilterState {
  query?: string
  groups?: string[]
  kinds?: string[]
  anomaliesOnly?: boolean
}

export interface TableLensOptions {
  theme?: TableLensThemeName
  mode?: TableLensMode
  showToolbar?: boolean
  multiFocus?: boolean
  /** Show compact-row labels and text/category values. Default true. Set false for 8px bar-only strips. */
  compactLabels?: boolean
}

export interface TableLensDiagnostics {
  instanceId: string
  theme: TableLensThemeName
  mode: TableLensMode
  sort: TableLensSortState | null
  filter: TableLensFilterState
  selectedRowId: string | null
  focalRowIds: string[]
  visibleCount: number
  totalCount: number
}

export interface TableLensViewerOptions extends TableLensOptions {
  container: HTMLElement
  data: TableLensDataset
  selectedRowId?: string | null
  focalRowIds?: string[]
  sort?: TableLensSortState | null
  filter?: TableLensFilterState
}

export interface TableLensSelectionChangePayload {
  rowId: string | null
  row: TableLensRow | null
}

export interface TableLensRowActivatePayload {
  rowId: string
  row: TableLensRow
  trigger: 'double-click' | 'enter' | 'button'
}

export interface TableLensFocusChangePayload {
  focalRowIds: string[]
}

export interface TableLensSortChangePayload {
  sort: TableLensSortState | null
}

export interface TableLensFilterChangePayload {
  filter: TableLensFilterState
  visibleCount: number
  totalCount: number
}

export interface TableLensModeChangePayload {
  mode: TableLensMode
}

export interface TableLensEventMap {
  selectionChange: TableLensSelectionChangePayload
  rowActivate: TableLensRowActivatePayload
  focusChange: TableLensFocusChangePayload
  sortChange: TableLensSortChangePayload
  filterChange: TableLensFilterChangePayload
  modeChange: TableLensModeChangePayload
  destroyed: undefined
}

export type TableLensEventName = keyof TableLensEventMap

export const DEFAULT_TABLE_LENS_OPTIONS: Required<
  Pick<TableLensOptions, 'theme' | 'mode' | 'showToolbar' | 'multiFocus' | 'compactLabels'>
> = {
  theme: 'light',
  mode: 'compact',
  showToolbar: true,
  multiFocus: false,
  compactLabels: true,
}
