import { describe, expect, it } from 'vitest'
import {
  galleryDatasets,
  localeFromPath,
  stripLocalePrefix,
  switchLocalePath,
  withLocale,
} from '../../src/lib/i18n'

describe('i18n path helpers', () => {
  it('detects locale from the pathname', () => {
    expect(localeFromPath('/')).toBe('en')
    expect(localeFromPath('/docs/api/')).toBe('en')
    expect(localeFromPath('/ru/')).toBe('ru')
    expect(localeFromPath('/ru/gallery/jmix-framework/')).toBe('ru')
  })

  it('prefixes Russian paths and leaves English paths unprefixed', () => {
    expect(withLocale('/', 'en')).toBe('/')
    expect(withLocale('/', 'ru')).toBe('/ru/')
    expect(withLocale('/gallery/', 'en')).toBe('/gallery/')
    expect(withLocale('/gallery/', 'ru')).toBe('/ru/gallery/')
    expect(withLocale('/docs/api', 'ru')).toBe('/ru/docs/api/')
    expect(withLocale('/ru/docs/api/', 'en')).toBe('/docs/api/')
  })

  it('switches locale while preserving the rest of the route', () => {
    expect(switchLocalePath('/gallery/jmix-framework/', 'ru')).toBe('/ru/gallery/jmix-framework/')
    expect(switchLocalePath('/ru/docs/api/', 'en')).toBe('/docs/api/')
    expect(switchLocalePath('/ru/', 'en')).toBe('/')
    expect(switchLocalePath('/', 'ru')).toBe('/ru/')
    expect(stripLocalePrefix('/ru/licensing/')).toBe('/licensing')
  })

  it('returns localized gallery metadata for Russian', () => {
    const ru = galleryDatasets('ru')
    expect(ru[0]?.title).toBe('Пилоты Формулы-1 всех времён')
    expect(ru[1]?.columns.find((c) => c.id === 'sizeKb')?.label).toBe('Размер, КБ')
  })
})
