import { test, expect } from '@playwright/test'

test.describe('showcase demo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://127.0.0.1:4173/')
    await expect(page.locator('body')).toHaveAttribute('data-demo-ready', '1')
  })

  test('defaults to the Formula 1 dataset', async ({ page }) => {
    await expect(page.locator('body')).toHaveAttribute('data-dataset', 'f1')
    await expect(page.locator('#dataset')).toHaveValue('f1')
    await expect(page.locator('#dataset-subtitle')).toContainText('Formula 1')
    await expect(page.locator('#dataset-subtitle')).toContainText('794 rows')
    await expect(page.locator('#dataset-attribution')).toContainText('F1DB')
    await expect(page.locator('[data-row-id="lewis-hamilton"]')).toBeVisible()
    await expect(page.locator('.tl-row')).toHaveCount(794)
    await expect(page.locator('.tl-range-readout')).toHaveText('1950–2026')
    await expect(page.locator('.tl-group-filter')).toBeHidden()
  })

  test('compact rows are shorter than focal row', async ({ page }) => {
    const compact = page.locator('.tl-row--compact').first()
    await expect(compact).toBeVisible()
    const compactBox = await compact.boundingBox()
    await page.locator('[data-row-id="lewis-hamilton"]').click()
    const focal = page.locator('[data-row-id="lewis-hamilton"]')
    await expect(focal).toHaveClass(/tl-row--focal/)
    const focalBox = await focal.boundingBox()
    expect(compactBox!.height).toBeGreaterThanOrEqual(16)
    expect(compactBox!.height).toBeLessThanOrEqual(19)
    expect(focalBox!.height).toBeGreaterThan(40)
    expect(focalBox!.height).toBeGreaterThan(compactBox!.height * 2)
  })

  test('compact rows show readable labels and category values without clipping', async ({ page }) => {
    const compact = page.locator('.tl-row--compact').first()
    const label = compact.locator('.tl-label-compact')
    await expect(label).toBeVisible()
    await expect(label).not.toHaveText('')
    await expect(label).toHaveCSS('font-size', '11px')
    await expect(label).toHaveCSS('text-overflow', 'ellipsis')
    await expect(label).toHaveCSS('white-space', 'nowrap')
    await expect(label).toHaveCSS('overflow', 'hidden')

    const geometry = await compact.evaluate((row) => {
      const labelEl = row.querySelector('.tl-label-compact') as HTMLElement
      const rowBox = row.getBoundingClientRect()
      const labelBox = labelEl.getBoundingClientRect()
      return {
        rowTop: rowBox.top,
        rowBottom: rowBox.bottom,
        labelTop: labelBox.top,
        labelBottom: labelBox.bottom,
        labelHeight: labelBox.height,
        scrollHeight: labelEl.scrollHeight,
        clientHeight: labelEl.clientHeight,
      }
    })
    expect(geometry.labelTop).toBeGreaterThanOrEqual(geometry.rowTop - 0.5)
    expect(geometry.labelBottom).toBeLessThanOrEqual(geometry.rowBottom + 0.5)
    expect(geometry.labelHeight).toBeGreaterThanOrEqual(12)
    expect(geometry.scrollHeight).toBeLessThanOrEqual(geometry.clientHeight + 1)

    await page.locator('#theme').selectOption('dark')
    await expect(page.locator('.tl-root[data-tl-theme="dark"]')).toBeVisible()
    const darkGeometry = await page.locator('.tl-row--compact').first().evaluate((row) => {
      const labelEl = row.querySelector('.tl-label-compact') as HTMLElement
      const rowBox = row.getBoundingClientRect()
      const labelBox = labelEl.getBoundingClientRect()
      return {
        rowTop: rowBox.top,
        rowBottom: rowBox.bottom,
        labelTop: labelBox.top,
        labelBottom: labelBox.bottom,
        scrollHeight: labelEl.scrollHeight,
        clientHeight: labelEl.clientHeight,
      }
    })
    expect(darkGeometry.labelTop).toBeGreaterThanOrEqual(darkGeometry.rowTop - 0.5)
    expect(darkGeometry.labelBottom).toBeLessThanOrEqual(darkGeometry.rowBottom + 0.5)
    expect(darkGeometry.scrollHeight).toBeLessThanOrEqual(darkGeometry.clientHeight + 1)

    await page.locator('#dataset').selectOption('jmix')
    await expect(page.locator('body')).toHaveAttribute('data-dataset', 'jmix')
    const jmixCompact = page.locator('.tl-row--compact').first()
    await expect(jmixCompact.locator('.tl-label-compact')).toBeVisible()
    await expect(jmixCompact.locator('[data-column-id="package"] .tl-text-value')).toBeVisible()
    await expect(jmixCompact.locator('[data-column-id="path"] .tl-text-value')).toBeVisible()
    await expect(jmixCompact.locator('[data-column-id="package"] .tl-text-value')).not.toHaveText('')
  })

  test('click expands row and expanded mode shows all focal', async ({ page }) => {
    await page.locator('[data-row-id="fernando-alonso"]').click()
    await expect(page.locator('[data-row-id="fernando-alonso"]')).toHaveClass(/tl-row--focal/)
    await expect(page.locator('[data-row-id="fernando-alonso"] .tl-activate-btn')).toHaveText('Open')
    await page.locator('.tl-mode-btn').click()
    const focalCount = await page.locator('.tl-row--focal').count()
    const rowCount = await page.locator('.tl-row').count()
    expect(focalCount).toBe(rowCount)
  })

  test('collapses a focal row with the close button, a second click, and Escape', async ({ page }) => {
    const row = page.locator('[data-row-id="fernando-alonso"]')
    await row.click()
    await expect(row).toHaveClass(/tl-row--focal/)
    await expect(row.locator('.tl-collapse-btn')).toHaveAttribute('aria-label', 'Collapse row')
    await row.locator('.tl-collapse-btn').click()
    await expect(page.locator('[data-row-id="fernando-alonso"]')).toHaveClass(/tl-row--compact/)

    await page.locator('[data-row-id="fernando-alonso"]').click()
    await expect(page.locator('[data-row-id="fernando-alonso"]')).toHaveClass(/tl-row--focal/)
    await page.locator('[data-row-id="fernando-alonso"] .tl-label').click()
    await expect(page.locator('[data-row-id="fernando-alonso"]')).toHaveClass(/tl-row--compact/)

    await page.locator('[data-row-id="fernando-alonso"]').click()
    await expect(page.locator('[data-row-id="fernando-alonso"]')).toHaveClass(/tl-row--focal/)
    await page.locator('.tl-root').focus()
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-row-id="fernando-alonso"]')).toHaveClass(/tl-row--compact/)
  })

  test('sorting, filtering, keyboard activate', async ({ page }) => {
    await page.locator('.tl-header-cell[data-column-id="wins"]').click()
    await expect(page.locator('.tl-header-cell[data-column-id="wins"]')).toHaveClass(/tl-sorted/)
    await page.locator('.tl-search').fill('Hamilton')
    await expect(page.locator('.tl-row')).not.toHaveCount(0)
    const activate = page.waitForEvent('console', (msg) => msg.text().includes('rowActivate'))
    await page.locator('.tl-root').focus()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await activate
    await page.locator('#theme').selectOption('dark')
    await expect(page.locator('.tl-root[data-tl-theme="dark"]')).toBeVisible()
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'dark')
  })

  test('focal anomaly details stay in a full-width strip and text cells ellipsis', async ({ page }) => {
    await page.locator('#dataset').selectOption('jmix')
    await expect(page.locator('body')).toHaveAttribute('data-dataset', 'jmix')
    const parser = page.locator('[data-row-id="jmix-data_data_src_main_java_io_jmix_data_impl_jpql_antlr2_JPA2Parser.java"]')
    await parser.click()
    await expect(parser).toHaveClass(/tl-row--focal/)
    await expect(parser.locator('.tl-row-anomalies')).toBeVisible()
    await expect(parser.locator('.tl-anomaly-list')).toHaveCount(0)
    const packageCell = parser.locator('[data-column-id="package"] .tl-text-value')
    await expect(packageCell).toHaveCSS('text-overflow', 'ellipsis')
    await expect(packageCell).toHaveCSS('overflow', 'hidden')
    const compactTick = page.locator('.tl-row--compact .tl-compact-tick').first()
    await expect(compactTick).toBeVisible()
    await expect(page.locator('.tl-row--compact .tl-label-compact').first()).toBeVisible()
  })

  test('switches datasets live and honors the dataset URL param', async ({ page }) => {
    await page.locator('#dataset').selectOption('jmix')
    await expect(page.locator('body')).toHaveAttribute('data-dataset', 'jmix')
    await expect(page).toHaveURL(/dataset=jmix/)
    await expect(page.locator('#dataset-subtitle')).toContainText('Jmix')
    await expect(page.locator('#dataset-attribution')).toContainText('jmix-framework/jmix')
    await expect(page.locator('.tl-header-cell[data-column-id="loc"]')).toBeVisible()
    await expect(page.locator('.tl-row')).toHaveCount(250)
    await expect(page.locator('[data-row-id="lewis-hamilton"]')).toHaveCount(0)

    await page.locator('#dataset').selectOption('f1')
    await expect(page.locator('body')).toHaveAttribute('data-dataset', 'f1')
    await expect(page.locator('[data-row-id="lewis-hamilton"]')).toBeVisible()

    await page.goto('http://127.0.0.1:4173/?dataset=jmix')
    await expect(page.locator('body')).toHaveAttribute('data-demo-ready', '1')
    await expect(page.locator('body')).toHaveAttribute('data-dataset', 'jmix')
    await expect(page.locator('#dataset')).toHaveValue('jmix')
    await expect(page.locator('.tl-header-cell[data-column-id="imports"]')).toBeVisible()
  })
})
