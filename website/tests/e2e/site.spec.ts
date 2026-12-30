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
    await expect(page.getByRole('link', { name: 'Why TableLens' })).toBeVisible()
    await expect(page.getByText('See 794 rows at once')).toHaveCount(0)
    await expect(page.getByText('you still scroll')).toBeVisible()
    await expect(page.locator('.tl-row')).toHaveCount(794)
    await expect(page.locator('.tl-range-readout')).toHaveText('1950–2026')
    await expect(page.locator('.tl-group-filter')).toBeHidden()

    await page.locator('.tl-header-cell[data-column-id="wins"]').click()
    await expect(page.locator('.tl-header-cell[data-column-id="wins"]')).toHaveClass(/tl-sorted/)

    await page.locator('.tl-search').fill('Lewis Hamilton')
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
    await expect(page.locator('.tl-row')).toHaveCount(794)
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
    test.setTimeout(90_000)
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/playground')
    await page.waitForSelector('[data-playground-shell][data-playground-ready="true"]', { timeout: 60_000 })
    await expect(page.locator('.tl-row')).toHaveCount(794)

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

  test('formula-1 years slider 1950–1950 keeps the full real 1950 field', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/gallery/formula-1/')
    await waitForViewer(page)
    await expect(page.locator('.tl-row')).toHaveCount(794)

    await page.locator('.tl-range-input--to').evaluate((el) => {
      const input = el as HTMLInputElement
      input.value = '1950'
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await expect(page.locator('.tl-range-readout')).toHaveText('1950–1950')
    await expect(page.locator('.tl-row')).toHaveCount(80)
    await expect(page.locator('.tl-row')).not.toHaveCount(11)
    await expect(page.locator('[data-row-id="juan-manuel-fangio"]')).toBeVisible()

    await page.locator('.tl-mode-btn').click()
    await expect(page.locator('.tl-row--focal')).toHaveCount(80)

    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('docs overview renders', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/docs/')
    await expect(page.getByRole('heading', { name: 'Documentation' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Why TableLens' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Getting Started' }).first()).toBeVisible()
    await page.goto('/docs/why')
    await expect(page.getByRole('heading', { name: 'Why TableLens' })).toBeVisible()
    await expect(page.getByText('JPA2Parser').first()).toBeVisible()
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      'href',
      'https://tablelens.digitilius.online/docs/why/',
    )
    await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
      'href',
      'https://tablelens.digitilius.online/ru/docs/why/',
    )
    await page.goto('/docs/api')
    await expect(page.getByRole('heading', { name: 'API Reference' })).toBeVisible()
    await expect(page.getByText('validateTableLensData').first()).toBeVisible()
    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('russian Formula 1 views show Driver header, team filter, and live row counts', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)

    for (const route of ['/ru/', '/ru/gallery/formula-1/']) {
      await page.goto(route)
      await waitForViewer(page)
      await expect(page.locator('.tl-header-label')).toHaveText('Пилот')
      await expect(page.locator('.tl-value-filter')).toBeVisible()
      await expect(page.locator('.tl-value-filter option').first()).toHaveText('Все команды')
      await expect(page.locator('.tl-kind-filter option').first()).toHaveText('Все страны')
      await expect(page.locator('[data-status]')).toContainText('794 строки')
      await expect(page.locator('[data-status]')).not.toContainText('250 строк')
    }

    await page.goto('/ru/')
    await waitForViewer(page)
    await page.locator('.tl-value-filter').selectOption('Ferrari')
    const ferrariCount = await page.locator('.tl-row').count()
    expect(ferrariCount).toBeGreaterThan(0)
    expect(ferrariCount).toBeLessThan(794)
    await expect(page.locator('[data-row-id="charles-leclerc"]')).toBeVisible()
    await expect(page.locator('[data-status]')).toContainText(`${ferrariCount} из 794 строк`)
    const constructors = await page.locator('.tl-row--focal [data-column-id="constructor"] .tl-text-value, .tl-row [data-column-id="constructor"] .tl-text-value').allTextContents()
    expect(constructors.length).toBe(ferrariCount)
    expect(constructors.every((value) => value === 'Ferrari')).toBe(true)

    await page.locator('.tl-value-filter').selectOption('')
    await expect(page.locator('.tl-row')).toHaveCount(794)
    await page.locator('.tl-range-input--to').evaluate((el) => {
      const input = el as HTMLInputElement
      input.value = '1950'
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await expect(page.locator('.tl-range-readout')).toHaveText('1950–1950')
    await expect(page.locator('.tl-row')).toHaveCount(80)
    await expect(page.locator('[data-status]')).toContainText('80 из 794 строк')

    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('english Formula 1 home uses Driver and All teams labels', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/')
    await waitForViewer(page)
    await expect(page.locator('.tl-header-label')).toHaveText('Driver')
    await expect(page.locator('.tl-value-filter option').first()).toHaveText('All teams')
    await expect(page.locator('.tl-kind-filter option').first()).toHaveText('All nationalities')
    await expect(page.locator('[data-status]')).toContainText('794 rows')
    await page.locator('.tl-header-cell[data-column-id="starts"]').click()
    await expect(page.locator('.tl-header-cell[data-column-id="starts"]')).toHaveClass(/tl-sorted/)
    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('gallery captions show live totals for Formula 1 and Jmix', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/gallery/formula-1/')
    await waitForViewer(page)
    await expect(page.locator('[data-status]')).toContainText('794 rows')
    await page.goto('/gallery/jmix-framework/')
    await waitForViewer(page)
    await expect(page.locator('[data-status]')).toContainText('250 rows')
    await page.goto('/ru/gallery/jmix-framework/')
    await waitForViewer(page)
    await expect(page.locator('[data-status]')).toContainText('250 строк')
    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('russian home renders lang, nav, and TableLens toolbar', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)
    await page.goto('/ru/')
    await waitForViewer(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
    await expect(page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('link', { name: 'Галерея' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Песочница' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Документация' })).toBeVisible()
    await expect(page.locator('.tl-search')).toHaveAttribute('placeholder', 'Поиск строк…')
    await expect(page.locator('.tl-range-filter-label')).toHaveText('Годы')
    await expect(page.locator('.tl-toolbar label[for$="-anomalies"]')).toHaveText('Только аномалии')
    await expect(page.locator('.tl-scale-label')).toHaveText('Шкала')
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      'href',
      'https://tablelens.digitilius.online/',
    )
    await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
      'href',
      'https://tablelens.digitilius.online/ru/',
    )
    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('language switcher maps gallery and docs routes both ways', async ({ page }) => {
    const { errors, pageErrors } = await collectErrors(page)

    const jmixEn = await page.goto('/gallery/jmix-framework/')
    expect(jmixEn?.ok()).toBeTruthy()
    await page.getByRole('group', { name: 'Language' }).getByRole('link', { name: 'RU' }).click()
    await expect(page).toHaveURL(/\/ru\/gallery\/jmix-framework\/?$/)
    expect((await page.goto('/ru/gallery/jmix-framework/'))?.ok()).toBeTruthy()
    await waitForViewer(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru')

    await page.getByRole('group', { name: 'Язык' }).getByRole('link', { name: 'EN' }).click()
    await expect(page).toHaveURL(/\/gallery\/jmix-framework\/?$/)
    expect((await page.goto('/gallery/jmix-framework/'))?.ok()).toBeTruthy()

    const apiRu = await page.goto('/ru/docs/api/')
    expect(apiRu?.ok()).toBeTruthy()
    await expect(page.getByRole('heading', { name: 'Справочник API' })).toBeVisible()
    await page.getByRole('group', { name: 'Язык' }).getByRole('link', { name: 'EN' }).click()
    await expect(page).toHaveURL(/\/docs\/api\/?$/)
    expect((await page.goto('/docs/api/'))?.ok()).toBeTruthy()
    await expect(page.getByRole('heading', { name: 'API Reference' })).toBeVisible()

    await page.getByRole('group', { name: 'Language' }).getByRole('link', { name: 'RU' }).click()
    await expect(page).toHaveURL(/\/ru\/docs\/api\/?$/)
    expect((await page.goto('/ru/docs/api/'))?.ok()).toBeTruthy()

    expect((await page.goto('/docs/why/'))?.ok()).toBeTruthy()
    await expect(page.getByRole('heading', { name: 'Why TableLens' })).toBeVisible()
    await page.getByRole('group', { name: 'Language' }).getByRole('link', { name: 'RU' }).click()
    await expect(page).toHaveURL(/\/ru\/docs\/why\/?$/)
    await expect(page.getByRole('heading', { name: 'Зачем нужен TableLens' })).toBeVisible()
    await page.getByRole('group', { name: 'Язык' }).getByRole('link', { name: 'EN' }).click()
    await expect(page).toHaveURL(/\/docs\/why\/?$/)

    expect(pageErrors).toEqual([])
    expect(errors).toEqual([])
  })

  test('all Russian routes load without console errors', async ({ page }) => {
    test.setTimeout(90_000)
    const routes = [
      '/ru/',
      '/ru/gallery/',
      '/ru/gallery/formula-1/',
      '/ru/gallery/jmix-framework/',
      '/ru/playground/',
      '/ru/docs/',
      '/ru/docs/why/',
      '/ru/docs/getting-started/',
      '/ru/docs/concepts/',
      '/ru/docs/api/',
      '/ru/docs/examples/',
      '/ru/technology/',
      '/ru/licensing/',
    ]
    for (const route of routes) {
      const { errors, pageErrors } = await collectErrors(page)
      const response = await page.goto(route)
      expect(response?.ok(), route).toBeTruthy()
      await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
      if (route === '/ru/' || route.includes('/gallery/formula-1') || route.includes('/gallery/jmix-framework')) {
        await waitForViewer(page)
      }
      if (route === '/ru/playground/') {
        await page.waitForSelector('[data-playground-shell][data-playground-ready="true"]', { timeout: 60_000 })
      }
      expect(pageErrors, route).toEqual([])
      expect(errors, route).toEqual([])
    }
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
