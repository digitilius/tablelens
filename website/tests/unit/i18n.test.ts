import { describe, expect, it } from 'vitest'
import {
  formatRowCount,
  formatViewerStatus,
  galleryDatasets,
  localeFromPath,
  ruRowWord,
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

  it('pluralizes Russian row counts and formats live captions', () => {
    expect(ruRowWord(1)).toBe('строка')
    expect(ruRowWord(3)).toBe('строки')
    expect(ruRowWord(80)).toBe('строк')
    expect(ruRowWord(794)).toBe('строки')
    expect(formatRowCount('ru', 794, 794)).toBe('794 строки')
    expect(formatRowCount('ru', 80, 794)).toBe('80 из 794 строк')
    expect(formatRowCount('en', 794, 794)).toBe('794 rows')
    expect(formatRowCount('en', 80, 794)).toBe('80 of 794 rows')
    expect(formatViewerStatus('ru', 794, 794, 'hint')).toBe('794 строки · hint')
  })
})
