import {
  TableLensViewer,
  validateTableLensData,
  type TableLensDataset,
  type TableLensThemeName,
} from '@digitilius/tablelens'
import '@digitilius/tablelens/style.css'
import { f1RangeFilter, isFormula1DatasetUrl } from '../lib/f1-range'
import {
  TABLELENS_LABELS,
  UI,
  formatViewerStatus,
  formula1TeamFilter,
  formula1ViewerLabels,
  isLocale,
  localizeDatasetColumns,
  type Locale,
} from '../lib/i18n'
import { THEME_EVENT } from '../lib/site'
import { getSiteTheme, mapSiteThemeToViewer } from './theme-init'

export type TableLensHostHandle = { destroy: () => void; viewer: TableLensViewer | null }

const JMIX_COMMIT = '433c7d65e5e879a2331cee88391ff60abfcea8a3'

function jmixSourcePath(row: { metadata?: Record<string, unknown>; values?: Record<string, unknown> }): string | null {
  const metaPath = row.metadata?.path
  if (typeof metaPath === 'string' && metaPath) return metaPath
  const valuePath = row.values?.path
  if (typeof valuePath === 'string' && valuePath) return valuePath
  return null
}

function openExternal(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}

function githubBlobUrl(path: string): string {
  const encoded = path
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/')
  return `https://github.com/jmix-framework/jmix/blob/${JMIX_COMMIT}/${encoded}`
}

function asDataset(raw: unknown): TableLensDataset {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Dataset JSON must be an object')
  }
  const file = raw as { columns?: TableLensDataset['columns']; rows?: TableLensDataset['rows'] }
  return validateTableLensData({
    columns: file.columns as TableLensDataset['columns'],
    rows: file.rows as TableLensDataset['rows'],
  })
}

export async function mountTableLensEmbed(root: HTMLElement): Promise<TableLensHostHandle> {
  const stage = root.querySelector<HTMLElement>('[data-stage]')
  const status = root.querySelector<HTMLElement>('[data-status]')
  if (!stage) {
    throw new Error('TableLens embed markup is incomplete')
  }

  const datasetUrl = root.dataset.datasetUrl
  if (!datasetUrl) {
    throw new Error('Missing data-dataset-url')
  }

  const rawLocale = root.dataset.locale ?? ''
  const locale: Locale = isLocale(rawLocale)
    ? rawLocale
    : document.documentElement.lang === 'ru'
      ? 'ru'
      : 'en'
  const ui = UI[locale]

  let viewer: TableLensViewer | null = null
  let themeListener: ((e: Event) => void) | null = null
  let pageHideListener: (() => void) | null = null

  const setStatus = (text: string) => {
    if (status) status.textContent = text
  }

  const applySiteTheme = (themeName?: TableLensThemeName) => {
    if (!viewer) return
    viewer.setTheme(themeName ?? mapSiteThemeToViewer(getSiteTheme()))
  }

  const teardown = () => {
    if (themeListener) window.removeEventListener(THEME_EVENT, themeListener)
    if (pageHideListener) window.removeEventListener('pagehide', pageHideListener)
    if (viewer) {
      viewer.destroy()
      viewer = null
    }
    stage.replaceChildren()
    root.removeAttribute('data-tablelens-ready')
  }

  try {
    setStatus(ui.loadingDataset)
    const res = await fetch(datasetUrl)
    if (!res.ok) throw new Error(`Failed to load ${datasetUrl}: ${res.status}`)
    const data = localizeDatasetColumns(asDataset(await res.json()), datasetUrl, locale)
    const isJmix = datasetUrl.includes('jmix-metrics')
    const isF1 = isFormula1DatasetUrl(datasetUrl)
    const rangeFilter = isF1 ? f1RangeFilter(data, ui.yearsRange) : null
    viewer = new TableLensViewer({
      container: stage,
      data,
      theme: mapSiteThemeToViewer(getSiteTheme()),
      mode: 'compact',
      multiFocus: true,
      rowActionLabel: isJmix ? 'GitHub ↗' : false,
      showGroupFilter: rangeFilter ? false : true,
      rangeFilter: rangeFilter ?? undefined,
      valueFilters: isF1 ? [formula1TeamFilter(locale)] : undefined,
      labels: isF1 ? formula1ViewerLabels(locale) : TABLELENS_LABELS[locale],
    })
    const updateCaption = () => {
      if (!viewer) return
      setStatus(formatViewerStatus(locale, viewer.getVisibleRowCount(), viewer.getTotalRowCount(), ui.viewerHint))
    }
    viewer.on('filterChange', updateCaption)
    if (isJmix) {
      viewer.on('rowActivate', ({ row }) => {
        const path = jmixSourcePath(row)
        if (path) openExternal(githubBlobUrl(path))
      })
    }
    root.setAttribute('data-tablelens-ready', 'true')
    updateCaption()

    themeListener = () => applySiteTheme()
    window.addEventListener(THEME_EVENT, themeListener)
    pageHideListener = teardown
    window.addEventListener('pagehide', pageHideListener)
  } catch (err) {
    const message = err instanceof Error ? err.message : ui.mountFailed
    setStatus(message)
    root.setAttribute('data-tablelens-error', 'true')
  }

  return {
    destroy: teardown,
    get viewer() {
      return viewer
    },
  }
}
