import { test, expect } from '@playwright/test'

const PARSER_ROW =
  '[data-row-id="jmix-data_data_src_main_java_io_jmix_data_impl_jpql_antlr2_JPA2Parser.java"]'

test.describe('numeric bar scaling', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://127.0.0.1:4173/?dataset=jmix')
    await expect(page.locator('body')).toHaveAttribute('data-demo-ready', '1')
    await expect(page.locator('.tl-scale-select')).toBeVisible()
  })

  test('toolbar switches Linear → P95 → P99 → Log and marks clipped overflow bars', async ({ page }) => {
    const parserLoc = page.locator(`${PARSER_ROW} [data-column-id="loc"] .tl-bar-fill`)
    const peerLoc = page.locator('.tl-row').nth(8).locator('[data-column-id="loc"] .tl-bar-fill')

    await expect(page.locator('.tl-scale-select')).toHaveValue('linear')
    await expect(page.locator('.tl-scale-select option')).toHaveText(['Linear', 'P99', 'P98', 'P95', 'Log'])
    const linearPeer = Number.parseFloat((await peerLoc.getAttribute('style'))?.match(/width:\s*([\d.]+)%/)?.[1] ?? '0')
    expect(linearPeer).toBeLessThan(15)
    await expect(page.locator('.tl-bar-clipped')).toHaveCount(0)

    await page.locator('.tl-scale-select').selectOption('clip:95')
    await expect(page.locator('.tl-root')).toHaveAttribute('data-tl-scale-mode', 'clipped')
    await expect(parserLoc).toHaveClass(/tl-bar-clipped/)
    await expect(parserLoc).toHaveAttribute('data-tl-clipped', 'true')
    await expect(parserLoc).toHaveAttribute('title', /exceeds P95 cap/)
    await expect(page.locator('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')).toHaveText('P95')
    const p95Clipped = await page.locator('[data-column-id="loc"] .tl-bar-clipped').count()
    expect(p95Clipped).toBeGreaterThanOrEqual(10)
    const clippedPeer = Number.parseFloat((await peerLoc.getAttribute('style'))?.match(/width:\s*([\d.]+)%/)?.[1] ?? '0')
    expect(clippedPeer).toBeGreaterThan(linearPeer * 3)

    await page.locator('.tl-scale-select').selectOption('clip:99')
    await expect(page.locator('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')).toHaveText('P99')
    await expect(parserLoc).toHaveAttribute('title', /exceeds P99 cap/)
    const p99Clipped = await page.locator('[data-column-id="loc"] .tl-bar-clipped').count()
    expect(p99Clipped).toBeGreaterThanOrEqual(2)
    expect(p99Clipped).toBeLessThanOrEqual(3)
    expect(p99Clipped).toBeLessThan(p95Clipped)

    await page.locator('.tl-scale-select').selectOption('log')
    await expect(page.locator('.tl-root')).toHaveAttribute('data-tl-scale-mode', 'log')
    await expect(page.locator('.tl-bar-clipped')).toHaveCount(0)
    await expect(page.locator('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')).toHaveText('log')
    const logPeer = Number.parseFloat((await peerLoc.getAttribute('style'))?.match(/width:\s*([\d.]+)%/)?.[1] ?? '0')
    expect(logPeer).toBeGreaterThan(linearPeer)

    await page.locator('.tl-scale-select').selectOption('linear')
    await expect(page.locator('.tl-root')).toHaveAttribute('data-tl-scale-mode', 'linear')
    await expect(page.locator('.tl-header-cell[data-column-id="loc"] .tl-scale-cue')).toHaveCount(0)
  })
})
