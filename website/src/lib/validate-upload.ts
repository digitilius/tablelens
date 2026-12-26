import { TableLensError, validateTableLensData, type TableLensDataset } from '@digitilius/tablelens'
import type { Locale } from './i18n'

export type UploadedDatasetResult =
  | { ok: true; data: TableLensDataset }
  | { ok: false; error: string }

const MESSAGES = {
  en: {
    empty: 'Paste a TableLensDataset JSON object with columns and rows.',
    invalidJson: 'Invalid JSON',
    parseError: 'JSON parse error',
    notObject: 'Dataset must be a JSON object with columns and rows arrays.',
    invalidDataset: 'Invalid TableLens dataset',
  },
  ru: {
    empty: 'Вставьте JSON-объект TableLensDataset с полями columns и rows.',
    invalidJson: 'Некорректный JSON',
    parseError: 'Ошибка разбора JSON',
    notObject: 'Набор данных должен быть JSON-объектом с массивами columns и rows.',
    invalidDataset: 'Некорректный набор данных TableLens',
  },
} as const

export function parseDatasetText(text: string, locale: Locale = 'en'): UploadedDatasetResult {
  const messages = MESSAGES[locale]
  const trimmed = text.trim()
  if (!trimmed) {
    return { ok: false, error: messages.empty }
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed)
  } catch (err) {
    const message = err instanceof Error ? err.message : messages.invalidJson
    return { ok: false, error: `${messages.parseError}: ${message}` }
  }
  return validateUploadedDataset(parsed, locale)
}

export function validateUploadedDataset(raw: unknown, locale: Locale = 'en'): UploadedDatasetResult {
  const messages = MESSAGES[locale]
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: messages.notObject }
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
    const message = err instanceof Error ? err.message : messages.invalidDataset
    return { ok: false, error: message }
  }
}
