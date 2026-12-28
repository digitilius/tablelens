import { describe, expect, it } from 'vitest'
import { canonicalPath, canonicalUrl, SITE_ORIGIN, THEME_EVENT, THEME_STORAGE_KEY } from '../../src/lib/site'
import { QUICK_START_INSTALL, QUICK_START_SNIPPET } from '../../src/lib/quick-start-snippet'

describe('site constants', () => {
  it('uses the TableLens origin and theme event names', () => {
    expect(SITE_ORIGIN).toBe('https://tablelens.digitilius.online')
    expect(THEME_STORAGE_KEY).toBe('tablelens-site-theme')
    expect(THEME_EVENT).toBe('tablelens-site-theme')
  })

  it('builds canonical URLs with trailing slashes on directory routes', () => {
    expect(canonicalPath('/')).toBe('/')
    expect(canonicalPath('/docs')).toBe('/docs/')
    expect(canonicalUrl('/gallery/formula-1')).toBe('https://tablelens.digitilius.online/gallery/formula-1/')
  })

  it('keeps the quick start snippet on the public API', () => {
    expect(QUICK_START_SNIPPET).toContain("from '@digitilius/tablelens'")
    expect(QUICK_START_SNIPPET).toContain('validateTableLensData')
    expect(QUICK_START_SNIPPET).toContain('TableLensViewer')
  })

  it('installs the published npm package', () => {
    expect(QUICK_START_INSTALL).toBe('npm install @digitilius/tablelens')
  })
})
