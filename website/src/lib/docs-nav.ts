export interface DocsNavItem {
  href: string
  label: string
}

export const DOCS_SIDEBAR: DocsNavItem[] = [
  { href: '/docs', label: 'Overview' },
  { href: '/docs/why', label: 'Why TableLens' },
  { href: '/docs/getting-started', label: 'Getting Started' },
  { href: '/docs/concepts', label: 'Concepts' },
  { href: '/docs/api', label: 'API Reference' },
  { href: '/docs/examples', label: 'Examples' },
  { href: '/licensing', label: 'Licensing' },
]

import { stripLocalePrefix } from './i18n'

export function docsNavActive(pathname: string, href: string): boolean {
  const path = stripLocalePrefix(pathname)
  const link = stripLocalePrefix(href)
  if (link === '/docs') return path === '/docs'
  if (link === '/licensing') return path === '/licensing'
  return path === link || path.startsWith(`${link}/`)
}
