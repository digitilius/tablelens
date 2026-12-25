import {
  TableLensViewer,
  type TableLensDataset,
  type TableLensMode,
  type TableLensScaleMode,
  type TableLensThemeName,
} from '@digitilius/tablelens'

import '@digitilius/tablelens/style.css'
import { GALLERY_DATASETS } from '../lib/datasets'
import { THEME_EVENT } from '../lib/site'
import { parseDatasetText, validateUploadedDataset } from '../lib/validate-upload'
import { getSiteTheme, mapSiteThemeToViewer } from './theme-init'

export type PlaygroundHandle = { destroy: () => void }

const EVENT_NAMES = [
  'selectionChange',
  'rowActivate',
  'focusChange',
  'sortChange',
  'filterChange',
  'modeChange',
  'scaleChange',
] as const

function isTheme(value: string): value is TableLensThemeName {
  return value === 'light' || value === 'dark' || value === 'minimal'
}

function isMode(value: string): value is TableLensMode {
  return value === 'compact' || value === 'expanded'
}

function isScaleMode(value: string): value is TableLensScaleMode {
  return value === 'linear' || value === 'clipped' || value === 'log'
}

export async function mountPlayground(root: HTMLElement): Promise<PlaygroundHandle> {
  const presetSelect = root.querySelector<HTMLSelectElement>('[data-preset-select]')!
  const fileInput = root.querySelector<HTMLInputElement>('[data-file-input]')!
  const textarea = root.querySelector<HTMLTextAreaElement>('[data-dataset-textarea]')!
  const applyBtn = root.querySelector<HTMLButtonElement>('[data-apply-dataset]')!
  const errorEl = root.querySelector<HTMLElement>('[data-dataset-error]')!
  const themeSelect = root.querySelector<HTMLSelectElement>('[data-theme-select]')!
  const modeSelect = root.querySelector<HTMLSelectElement>('[data-mode-select]')!
  const scaleSelect = root.querySelector<HTMLSelectElement>('[data-scale-select]')!
  const clipSelect = root.querySelector<HTMLSelectElement>('[data-clip-select]')!
  const clipCustom = root.querySelector<HTMLInputElement>('[data-clip-custom]')!
  const stage = root.querySelector<HTMLElement>('[data-stage]')!
  const status = root.querySelector<HTMLElement>('[data-status]')!
  const eventLog = root.querySelector<HTMLElement>('[data-event-log]')!
  const diagnostics = root.querySelector<HTMLElement>('[data-diagnostics]')!

  let viewer: TableLensViewer | null = null

  const setError = (message: string | null) => {
    if (!message) {
      errorEl.hidden = true
      errorEl.textContent = ''
      return
    }
    errorEl.hidden = false
    errorEl.textContent = message
  }

  const logEvent = (name: string, payload: unknown) => {
    const line = document.createElement('div')
    line.className = 'event-log__line'
    line.textContent = `${name}: ${JSON.stringify(payload)}`
    eventLog.appendChild(line)
    eventLog.scrollTop = eventLog.scrollHeight
  }

  const refreshDiagnostics = () => {
    if (!viewer) {
      diagnostics.textContent = '—'
      return
    }
    diagnostics.textContent = JSON.stringify(viewer.getDiagnostics(), null, 2)
  }

  const readClipPercentile = (): number => {
    if (clipSelect.value === 'custom') {
      const custom = Number(clipCustom.value)
      return Number.isFinite(custom) ? custom : 95
    }
    const preset = Number(clipSelect.value)
    return Number.isFinite(preset) ? preset : 95
  }

  const syncClipControls = (percentile: number) => {
    const presets = ['95', '98', '99', '99.5', '99.9', '99.99']
    const asText = String(percentile)
    if (presets.includes(asText)) {
      clipSelect.value = asText
      clipCustom.hidden = true
    } else {
      clipSelect.value = 'custom'
      clipCustom.hidden = false
      clipCustom.value = asText
    }
  }

  const applyClipPercentile = () => {
    if (!viewer) return
    viewer.setClipPercentile(readClipPercentile())
    if (viewer.getScaleMode() !== 'clipped') viewer.setScaleMode('clipped')
    scaleSelect.value = 'clipped'
    syncClipControls(viewer.getClipPercentile())
    refreshDiagnostics()
  }

  const bindViewer = (data: TableLensDataset) => {
    viewer?.destroy()
    const theme = isTheme(themeSelect.value) ? themeSelect.value : mapSiteThemeToViewer(getSiteTheme())
    const mode = isMode(modeSelect.value) ? modeSelect.value : 'compact'
    const scaleMode = isScaleMode(scaleSelect.value) ? scaleSelect.value : 'linear'
    viewer = new TableLensViewer({
      container: stage,
      data,
      theme,
      mode,
      scaleMode,
      clipPercentile: readClipPercentile(),
      multiFocus: true,
      rowActionLabel: 'Emit rowActivate',
    })
    for (const event of EVENT_NAMES) {
      viewer.on(event, (payload) => {
        logEvent(event, payload)
        if (event === 'scaleChange' && payload && typeof payload === 'object' && 'scaleMode' in payload) {
          const next = payload as { scaleMode: string; clipPercentile?: number }
          if (isScaleMode(next.scaleMode)) scaleSelect.value = next.scaleMode
          if (typeof next.clipPercentile === 'number') syncClipControls(next.clipPercentile)
        }
        refreshDiagnostics()
      })
    }
    root.setAttribute('data-playground-ready', 'true')
    status.textContent = `${data.rows.length} rows · ${data.columns.length} columns`
    refreshDiagnostics()
  }

  const loadPreset = async (slug: string) => {
    const preset = GALLERY_DATASETS.find((d) => d.slug === slug) ?? GALLERY_DATASETS[0]
    status.textContent = `Loading ${preset.shortTitle}…`
    const res = await fetch(preset.dataPath)
    if (!res.ok) throw new Error(`Failed to load ${preset.dataPath}`)
    const raw = await res.json()
    const result = validateUploadedDataset(raw)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError(null)
    textarea.value = JSON.stringify({ columns: result.data.columns, rows: result.data.rows }, null, 2)
    bindViewer(result.data)
  }

  presetSelect.addEventListener('change', () => {
    void loadPreset(presetSelect.value)
  })

  applyBtn.addEventListener('click', () => {
    const result = parseDatasetText(textarea.value)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError(null)
    bindViewer(result.data)
  })

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0]
    if (!file) return
    const text = await file.text()
    textarea.value = text
    const result = parseDatasetText(text)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError(null)
    bindViewer(result.data)
  })

  themeSelect.addEventListener('change', () => {
    if (viewer && isTheme(themeSelect.value)) viewer.setTheme(themeSelect.value)
    refreshDiagnostics()
  })

  modeSelect.addEventListener('change', () => {
    if (viewer && isMode(modeSelect.value)) viewer.setMode(modeSelect.value)
    refreshDiagnostics()
  })

  scaleSelect.addEventListener('change', () => {
    if (viewer && isScaleMode(scaleSelect.value)) viewer.setScaleMode(scaleSelect.value)
    refreshDiagnostics()
  })

  clipSelect.addEventListener('change', () => {
    clipCustom.hidden = clipSelect.value !== 'custom'
    if (clipSelect.value === 'custom' && !clipCustom.value) clipCustom.value = '99.5'
    applyClipPercentile()
  })

  clipCustom.addEventListener('change', () => {
    applyClipPercentile()
  })

  const onSiteTheme = () => {
    const mapped = mapSiteThemeToViewer(getSiteTheme())
    if (themeSelect.value !== 'minimal') {
      themeSelect.value = mapped
      viewer?.setTheme(mapped)
      refreshDiagnostics()
    }
  }
  window.addEventListener(THEME_EVENT, onSiteTheme)

  const destroy = () => {
    window.removeEventListener(THEME_EVENT, onSiteTheme)
    viewer?.destroy()
    viewer = null
    root.removeAttribute('data-playground-ready')
  }
  window.addEventListener('pagehide', destroy)

  themeSelect.value = mapSiteThemeToViewer(getSiteTheme())
  await loadPreset(presetSelect.value || GALLERY_DATASETS[0].slug)

  return { destroy }
}
