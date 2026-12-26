export type TableLensMode = 'compact' | 'expanded'
export type TableLensThemeName = 'light' | 'dark' | 'minimal'
export type TableLensScaleMode = 'linear' | 'clipped' | 'log'
export type TableLensScaleScope = 'visible' | 'all'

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
  /** Overrides viewer `scaleMode` for this metric column. */
  scale?: TableLensScaleMode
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

export interface TableLensRangeFilter {
  label?: string
  min: number
  max: number
  step?: number
  initialMin?: number
  initialMax?: number
  getRange: (row: TableLensRow) => [number, number] | null
}

/** Categorical dropdown filter over unique `row.values[columnId]` strings. */
export interface TableLensValueFilter {
  columnId: string
  allLabel: string
  ariaLabel?: string
}

/** User-visible viewer strings. English defaults apply when a key is omitted. */
export interface TableLensLabels {
  searchPlaceholder: string
  searchAria: string
  allGroups: string
  allKinds: string
  groupFilterAria: string
  kindFilterAria: string
  anomaliesOnly: string
  scaleLabel: string
  scaleLinear: string
  scaleLog: string
  modeCompact: string
  modeExpanded: string
  rowHeader: string
  collapseRowAria: string
  rangeFromAria: string
  rangeToAria: string
  emptyState: string
}

export interface TableLensOptions {
  theme?: TableLensThemeName
  mode?: TableLensMode
  showToolbar?: boolean
  /** Show the discrete group dropdown. Default `true`. Row group color ticks stay visible when this is `false`. */
  showGroupFilter?: boolean
  /** Optional dual-handle numeric range filter rendered in the toolbar. */
  rangeFilter?: TableLensRangeFilter
  /**
   * Optional categorical dropdowns. Each entry renders a toolbar `<select>`
   * populated with sorted unique non-empty string values from `row.values[columnId]`.
   */
  valueFilters?: TableLensValueFilter[]
  multiFocus?: boolean
  /** Show compact-row labels and text/category values. Default true. Set false for 8px bar-only strips. */
  compactLabels?: boolean
  /**
   * Label for the focal-row action button. Omit, pass `false`, or pass an empty
   * string to hide the button. Double-click and Enter still emit `rowActivate`.
   */
  rowActionLabel?: string | false
  /**
   * Optional UI string overrides. Omitted keys keep the English defaults so
   * existing callers need no changes.
   */
  labels?: Partial<TableLensLabels>
  /** Numeric bar scale. Default `'linear'` preserves historical widths. */
  scaleMode?: TableLensScaleMode
  /** Percentile cap used by `clipped` mode. Default `95`. Clamped to `(50, 99.99]`. */
  clipPercentile?: number
  /**
   * Rows used to compute scale maxima and percentile caps.
   * Default `'visible'` recalculates bars from the currently filtered rows.
   */
  scaleScope?: TableLensScaleScope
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
  scaleMode: TableLensScaleMode
  clipPercentile: number
  scaleScope: TableLensScaleScope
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

export interface TableLensRangeFilterChangePayload {
  min: number
  max: number
}

export interface TableLensModeChangePayload {
  mode: TableLensMode
}

export interface TableLensScaleChangePayload {
  scaleMode: TableLensScaleMode
  clipPercentile: number
}

export interface TableLensEventMap {
  selectionChange: TableLensSelectionChangePayload
  rowActivate: TableLensRowActivatePayload
  focusChange: TableLensFocusChangePayload
  sortChange: TableLensSortChangePayload
  filterChange: TableLensFilterChangePayload
  rangeFilterChange: TableLensRangeFilterChangePayload
  modeChange: TableLensModeChangePayload
  scaleChange: TableLensScaleChangePayload
  destroyed: undefined
}

export type TableLensEventName = keyof TableLensEventMap

export const DEFAULT_TABLE_LENS_OPTIONS: Required<
  Pick<
    TableLensOptions,
    | 'theme'
    | 'mode'
    | 'showToolbar'
    | 'showGroupFilter'
    | 'multiFocus'
    | 'compactLabels'
    | 'scaleMode'
    | 'clipPercentile'
    | 'scaleScope'
  >
> = {
  theme: 'light',
  mode: 'compact',
  showToolbar: true,
  showGroupFilter: true,
  multiFocus: false,
  compactLabels: true,
  scaleMode: 'linear',
  clipPercentile: 95,
  scaleScope: 'visible',
}

export const TABLE_LENS_CLIP_PERCENTILE_MIN = 50
export const TABLE_LENS_CLIP_PERCENTILE_MAX = 99.99

export const DEFAULT_TABLE_LENS_LABELS: TableLensLabels = {
  searchPlaceholder: 'Search rows…',
  searchAria: 'Search',
  allGroups: 'All groups',
  allKinds: 'All kinds',
  groupFilterAria: 'Filter by group',
  kindFilterAria: 'Filter by kind',
  anomaliesOnly: 'Anomalies only',
  scaleLabel: 'Scale',
  scaleLinear: 'Linear',
  scaleLog: 'Log',
  modeCompact: 'Compact',
  modeExpanded: 'Expanded',
  rowHeader: 'Row',
  collapseRowAria: 'Collapse row',
  rangeFromAria: 'From',
  rangeToAria: 'To',
  emptyState: 'No rows match the current filters.',
}
