export const SITE_ORIGIN = 'https://tablelens.digitilius.online'
export const SITE_NAME = 'Digitilius TableLens'

/** Path for canonical / og:url — matches @astrojs/sitemap trailing slashes on directory routes. */
export function canonicalPath(pathname: string): string {
  if (pathname === '/' || pathname === '') return '/'
  return pathname.endsWith('/') ? pathname : `${pathname}/`
}

export function canonicalUrl(pathname: string): string {
  return new URL(canonicalPath(pathname), SITE_ORIGIN).href
}

export const SITE_SLOGAN = 'Scan the whole table. Focus the row that matters.'
export const SITE_DESCRIPTION =
  'A focus+context table visualization library for scannable metrics at scale.'

export const THEME_STORAGE_KEY = 'tablelens-site-theme'
export const THEME_EVENT = 'tablelens-site-theme'

export type SiteTheme = 'light' | 'dark'

export function resolveSiteTheme(stored: string | null, prefersDark: boolean): SiteTheme {
  if (stored === 'light' || stored === 'dark') return stored
  return prefersDark ? 'dark' : 'light'
}
