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
    await expect(page.locator('#dataset-subtitle')).toContainText('250 rows')
    await expect(page.locator('#dataset-attribution')).toContainText('F1DB')
    await expect(page.locator('[data-row-id="lewis-hamilton"]')).toBeVisible()
    await expect(page.locator('.tl-row')).toHaveCount(250)
  })

  test('compact rows are shorter than focal row', async ({ page }) => {
    const compact = page.locator('.tl-row--compact').first()
    await expect(compact).toBeVisible()
    const compactBox = await compact.boundingBox()
    await page.locator('[data-row-id="lewis-hamilton"]').click()
    const focal = page.locator('[data-row-id="lewis-hamilton"]')
    await expect(focal).toHaveClass(/tl-row--focal/)
    const focalBox = await focal.boundingBox()
    expect(compactBox!.height).toBeLessThan(20)
    expect(focalBox!.height).toBeGreaterThan(40)
  })

  test('click expands row and expanded mode shows all focal', async ({ page }) => {
    await page.locator('[data-row-id="fernando-alonso"]').click()
    await expect(page.locator('[data-row-id="fernando-alonso"]')).toHaveClass(/tl-row--focal/)
    await page.locator('.tl-mode-btn').click()
    const focalCount = await page.locator('.tl-row--focal').count()
    const rowCount = await page.locator('.tl-row').count()
    expect(focalCount).toBe(rowCount)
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
