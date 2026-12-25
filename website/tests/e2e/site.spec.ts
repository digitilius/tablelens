import { test, expect, type Page } from '@playwright/test'

async function collectErrors(page: Page) {
  const errors: string[] = []
  const pageErrors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => pageErrors.push(String(err)))
  return { errors, pageErrors }
}

async function waitForViewer(page: Page) {
  await page.waitForSelector('[data-tablelens-embed][data-tablelens-ready="true"]', { timeout: 60_000 })
  await expect(page.locator('.tl-root')).toBeVisible()
  await expect(page.locator('.tl-row').first()).toBeVisible()
}

test.describe('Digitilius TableLens website', () => {
  test('home mounts the Formula 1 viewer with working sort and filter', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/')
    await waitForViewer(page)
    await expect(page.getByRole('heading', { name: 'Digitilius TableLens' })).toBeVisible()
    await expect(page.locator('.tl-row')).toHaveCount(250)
    await expect(page.locator('.tl-range-readout')).toHaveText('1950–2026')
    await expect(page.locator('.tl-group-filter')).toBeHidden()

    await page.locator('.tl-header-cell[data-column-id="wins"]').click()
    await expect(page.locator('.tl-header-cell[data-column-id="wins"]')).toHaveClass(/tl-sorted/)

    await page.locator('.tl-search').fill('Hamilton')
    await expect(page.locator('.tl-row')).toHaveCount(1)
    await expect(page.locator('.tl-row')).toHaveAttribute('data-row-id', 'lewis-hamilton')

    await page.locator('.tl-row').click()
    await expect(page.locator('.tl-row--focal')).toHaveCount(1)
    await expect(page.locator('.tl-row--focal .tl-collapse-btn')).toHaveAttribute('aria-label', 'Collapse row')
    await expect(page.locator('.tl-activate-btn')).toHaveCount(0)

    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('gallery formula-1 and jmix-framework mount live viewers', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)

    await page.goto('/gallery/formula-1')
    await waitForViewer(page)
    await expect(page.getByRole('heading', { name: 'Formula 1 All-Time Drivers' })).toBeVisible()
    await expect(page.getByText('EXTRAORDINARY_WIN_RATE')).toBeVisible()
    await expect(page.locator('.tl-row')).toHaveCount(250)
    await expect(page.locator('.tl-range-filter-label')).toHaveText('Years')
    await expect(page.locator('.tl-range-readout')).toHaveText('1950–2026')

    await page.goto('/gallery/jmix-framework')
    await waitForViewer(page)
    await expect(page.getByRole('heading', { name: 'Jmix Framework' })).toBeVisible()
    await expect(page.getByText('OVERSIZED_HIGH_COUPLING')).toBeVisible()
    await expect(page.locator('.tl-row')).toHaveCount(250)
    await expect(page.locator('.tl-range-filter')).toHaveCount(0)
    await expect(page.locator('.tl-group-filter')).toBeVisible()
    await page.locator('.tl-scale-select').selectOption('clip:99')
    await expect(page.locator('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')).toHaveText('P99')
    const jmixRow = page.locator(
      '[data-row-id="jmix-fullcalendar_fullcalendar-flowui-kit_src_main_java_io_jmix_fullcalendarflowui_kit_component_JmixFullCalendar.java"]',
    )
    await jmixRow.click()
    await expect(jmixRow).toHaveClass(/tl-row--focal/)
    await expect(jmixRow.locator('.tl-collapse-btn')).toBeVisible()
    await expect(jmixRow.locator('.tl-activate-btn')).toHaveText('GitHub ↗')

    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('playground validates JSON and records events', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/playground')
    await page.waitForSelector('[data-playground-shell][data-playground-ready="true"]', { timeout: 60_000 })
    await expect(page.locator('.tl-row')).toHaveCount(250)

    await page.locator('[data-dataset-textarea]').fill('{')
    await page.locator('[data-apply-dataset]').click()
    await expect(page.locator('[data-dataset-error]')).toBeVisible()
    await expect(page.locator('[data-dataset-error]')).toContainText('JSON parse error')

    await page.locator('[data-preset-select]').selectOption('jmix-framework')
    await page.waitForSelector('[data-playground-shell][data-playground-ready="true"]', { timeout: 60_000 })
    await expect(page.locator('.tl-row')).toHaveCount(250)

    await page.locator('[data-theme-select]').selectOption('minimal')
    await expect(page.locator('.tl-root')).toHaveAttribute('data-tl-theme', 'minimal')
    await page.locator('[data-mode-select]').selectOption('expanded')
    await expect(page.locator('[data-event-log]')).toContainText('modeChange')
    await page.locator('[data-scale-select]').selectOption('clipped')
    await expect(page.locator('[data-event-log]')).toContainText('scaleChange')
    await expect(page.locator('.tl-root')).toHaveAttribute('data-tl-scale-mode', 'clipped')
    await page.locator('[data-clip-select]').selectOption('99')
    await expect(page.locator('[data-event-log]')).toContainText('"clipPercentile":99')
    await page.locator('[data-mode-select]').selectOption('compact')
    await page.locator('.tl-row').first().click()
    await expect(page.locator('.tl-row--focal .tl-activate-btn')).toHaveText('Emit rowActivate')
    await page.locator('.tl-row--focal .tl-activate-btn').click()
    await expect(page.locator('[data-event-log]')).toContainText('rowActivate')

    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('docs overview renders', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/docs/')
    await expect(page.getByRole('heading', { name: 'Documentation' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Getting Started' }).first()).toBeVisible()
    await page.goto('/docs/api')
    await expect(page.getByRole('heading', { name: 'API Reference' })).toBeVisible()
    await expect(page.getByText('validateTableLensData').first()).toBeVisible()
    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('theme toggle switches light and dark and syncs the viewer', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/')
    await waitForViewer(page)

    const toggle = page.locator('[data-theme-toggle]')
    const html = page.locator('html')
    const initial = await html.getAttribute('data-theme')
    await toggle.click()
    const next = initial === 'dark' ? 'light' : 'dark'
    await expect(html).toHaveAttribute('data-theme', next)
    await expect(page.locator('.tl-root')).toHaveAttribute('data-tl-theme', next)

    await toggle.click()
    const restored = next === 'dark' ? 'light' : 'dark'
    await expect(html).toHaveAttribute('data-theme', restored)
    await expect(page.locator('.tl-root')).toHaveAttribute('data-tl-theme', restored)

    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })
})
