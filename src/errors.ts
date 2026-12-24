export type TableLensErrorCode =
  | 'INVALID_CONTAINER'
  | 'INVALID_DATA'
  | 'DUPLICATE_ROW_ID'
  | 'DUPLICATE_COLUMN_ID'
  | 'UNKNOWN_COLUMN'
  | 'DESTROYED'

export class TableLensError extends Error {
  readonly code: TableLensErrorCode
  constructor(code: TableLensErrorCode, message?: string) {
    super(message ?? code)
    this.name = 'TableLensError'
    this.code = code
  }
}