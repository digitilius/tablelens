import { test, expect } from '@playwright/test'

test.describe('strict CSP fixture', () => {
  test('loads without CSP violations or console errors', async ({ page }) => {
    const cspViolations: string[] = []
    const consoleErrors: string[] = []
    const pageErrors: string[] = []

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => pageErrors.push(String(err)))
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => {
        ;(window as unknown as { __csp: string[] }).__csp =
          (window as unknown as { __csp?: string[] }).__csp ?? []
        ;(window as unknown as { __csp: string[] }).__csp.push(e.violatedDirective)
      })
    })

    await page.goto('http://127.0.0.1:4188/')
    await expect(page.locator('body')).toHaveAttribute('data-ready', '1')
    const violated = await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? [])
    cspViolations.push(...violated)

    expect(cspViolations).toEqual([])
    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
    await expect(page.locator('.tl-row--focal')).toHaveCount(1)
  })

  test('scale switching stays CSP-safe and marks clipped bars', async ({ page }) => {
    const cspViolations: string[] = []
    page.on('console', () => {})
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => {
        ;(window as unknown as { __csp: string[] }).__csp =
          (window as unknown as { __csp?: string[] }).__csp ?? []
        ;(window as unknown as { __csp: string[] }).__csp.push(e.violatedDirective)
      })
    })

    await page.goto('http://127.0.0.1:4188/')
    await expect(page.locator('body')).toHaveAttribute('data-ready', '1')
    await page.locator('.tl-scale-select').selectOption('clip:95')
    await expect(page.locator('[data-row-id="r16"] .tl-bar-clipped').first()).toBeVisible()
    await expect(page.locator('[data-row-id="r16"] [data-tl-clipped="true"]').first()).toBeVisible()
    await page.locator('.tl-scale-select').selectOption('log')
    await expect(page.locator('.tl-header-cell[data-column-id="latency"] .tl-scale-cue')).toHaveText('log')

    const violated = await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? [])
    cspViolations.push(...violated)
    expect(cspViolations).toEqual([])
  })
})