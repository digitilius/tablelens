import { test, expect } from '@playwright/test'

test.describe('showcase demo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://127.0.0.1:4173/')
    await expect(page.locator('body')).toHaveAttribute('data-demo-ready', '1')
  })

  test('compact rows are shorter than focal row', async ({ page }) => {
    const compact = page.locator('.tl-row--compact').first()
    await expect(compact).toBeVisible()
    const compactBox = await compact.boundingBox()
    await page.locator('[data-row-id="svc-001"]').click()
    const focal = page.locator('[data-row-id="svc-001"]')
    await expect(focal).toHaveClass(/tl-row--focal/)
    const focalBox = await focal.boundingBox()
    expect(compactBox!.height).toBeLessThan(20)
    expect(focalBox!.height).toBeGreaterThan(40)
  })

  test('click expands row and expanded mode shows all focal', async ({ page }) => {
    await page.locator('[data-row-id="svc-010"]').click()
    await expect(page.locator('[data-row-id="svc-010"]')).toHaveClass(/tl-row--focal/)
    await page.locator('.tl-mode-btn').click()
    const focalCount = await page.locator('.tl-row--focal').count()
    const rowCount = await page.locator('.tl-row').count()
    expect(focalCount).toBe(rowCount)
  })

  test('sorting, filtering, keyboard activate', async ({ page }) => {
    await page.locator('.tl-header-cell[data-column-id="errors"]').click()
    await expect(page.locator('.tl-header-cell[data-column-id="errors"]')).toHaveClass(/tl-sorted/)
    await page.locator('.tl-search').fill('billing')
    await expect(page.locator('.tl-row')).not.toHaveCount(0)
    const activate = page.waitForEvent('console', (msg) => msg.text().includes('rowActivate'))
    await page.locator('.tl-root').focus()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await activate
    await page.locator('#theme').selectOption('dark')
    await expect(page.locator('[data-tl-theme="dark"]')).toBeVisible()
  })
})