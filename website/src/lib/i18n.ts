import type { TableLensDataset, TableLensLabels } from '@digitilius/tablelens'
import { GALLERY_DATASETS, type GalleryDataset, type GallerySlug } from './datasets'

export type Locale = 'en' | 'ru'

export const LOCALES: Locale[] = ['en', 'ru']

export function isLocale(value: string): value is Locale {
  return value === 'en' || value === 'ru'
}

function stripQueryHash(pathname: string): string {
  return pathname.split('?')[0]?.split('#')[0] ?? pathname
}

/** Normalize to a leading-slash path without a trailing slash, except for `/`. */
export function normalizePathname(pathname: string): string {
  let path = stripQueryHash(pathname || '/')
  if (!path.startsWith('/')) path = `/${path}`
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  return path || '/'
}

export function localeFromPath(pathname: string): Locale {
  const path = normalizePathname(pathname)
  if (path === '/ru' || path.startsWith('/ru/')) return 'ru'
  return 'en'
}

export function stripLocalePrefix(pathname: string): string {
  const path = normalizePathname(pathname)
  if (path === '/ru') return '/'
  if (path.startsWith('/ru/')) {
    const rest = path.slice(3)
    return rest.startsWith('/') ? rest : `/${rest}`
  }
  return path
}

function withTrailingSlash(path: string): string {
  if (path === '/') return '/'
  return path.endsWith('/') ? path : `${path}/`
}

/** Prefix a site path with the locale. English stays unprefixed. */
export function withLocale(path: string, locale: Locale): string {
  const stripped = withTrailingSlash(stripLocalePrefix(path))
  if (locale === 'en') return stripped
  if (stripped === '/') return '/ru/'
  return `/ru${stripped}`
}

export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  return withLocale(pathname, targetLocale)
}

export function htmlLang(locale: Locale): 'en' | 'ru' {
  return locale
}

export interface SiteUiStrings {
  skipToContent: string
  navAria: string
  navGallery: string
  navPlayground: string
  navDocs: string
  navTechnology: string
  navLicensing: string
  languageAria: string
  themeToggleAria: string
  themeDark: string
  themeLight: string
  footerLicense: string
  footerLicensing: string
  footerSource: string
  copy: string
  copied: string
  copyFailed: string
  copyAria: string
  docsSidebarAria: string
  docsOnThisPage: string
  notFoundTitle: string
  notFoundDescription: string
  notFoundHeading: string
  notFoundBody: string
  notFoundHome: string
  preparingViewer: string
  loadingDataset: string
  viewerHint: string
  mountFailed: string
  preparingPlayground: string
  loadingPreset: string
  playgroundStatus: string
  playgroundRows: string
  playgroundColumns: string
  yearsRange: string
  rowActionPlayground: string
}

export const UI: Record<Locale, SiteUiStrings> = {
  en: {
    skipToContent: 'Skip to content',
    navAria: 'Main',
    navGallery: 'Gallery',
    navPlayground: 'Playground',
    navDocs: 'Docs',
    navTechnology: 'Technology',
    navLicensing: 'Licensing',
    languageAria: 'Language',
    themeToggleAria: 'Toggle color theme',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    footerLicense: 'is licensed under Apache-2.0.',
    footerLicensing: 'Licensing',
    footerSource: 'Source repository',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Failed',
    copyAria: 'Copy code to clipboard',
    docsSidebarAria: 'Documentation',
    docsOnThisPage: 'On this page',
    notFoundTitle: 'Not found',
    notFoundDescription: 'The requested Digitilius TableLens page could not be found.',
    notFoundHeading: 'Page not found',
    notFoundBody: 'That URL is not part of the static site, or it may have moved.',
    notFoundHome: 'Back to Home',
    preparingViewer: 'Preparing viewer…',
    loadingDataset: 'Loading dataset…',
    viewerHint: 'click a strip to expand · click a column header to sort',
    mountFailed: 'Failed to mount TableLens',
    preparingPlayground: 'Preparing playground…',
    loadingPreset: 'Loading',
    playgroundStatus: 'rows',
    playgroundRows: 'rows',
    playgroundColumns: 'columns',
    yearsRange: 'Years',
    rowActionPlayground: 'Emit rowActivate',
  },
  ru: {
    skipToContent: 'Перейти к содержимому',
    navAria: 'Основная навигация',
    navGallery: 'Галерея',
    navPlayground: 'Песочница',
    navDocs: 'Документация',
    navTechnology: 'Технология',
    navLicensing: 'Лицензия',
    languageAria: 'Язык',
    themeToggleAria: 'Переключить цветовую тему',
    themeDark: 'Тёмная тема',
    themeLight: 'Светлая тема',
    footerLicense: 'распространяется по лицензии Apache-2.0.',
    footerLicensing: 'Лицензия',
    footerSource: 'Исходный репозиторий',
    copy: 'Копировать',
    copied: 'Скопировано',
    copyFailed: 'Ошибка',
    copyAria: 'Скопировать код в буфер обмена',
    docsSidebarAria: 'Документация',
    docsOnThisPage: 'На этой странице',
    notFoundTitle: 'Страница не найдена',
    notFoundDescription: 'Запрошенная страница Digitilius TableLens не найдена.',
    notFoundHeading: 'Страница не найдена',
    notFoundBody: 'Этого адреса нет на статическом сайте, либо страница была перемещена.',
    notFoundHome: 'На главную',
    preparingViewer: 'Подготовка просмотрщика…',
    loadingDataset: 'Загрузка набора данных…',
    viewerHint: 'нажмите на полосу, чтобы раскрыть · нажмите заголовок столбца для сортировки',
    mountFailed: 'Не удалось запустить TableLens',
    preparingPlayground: 'Подготовка песочницы…',
    loadingPreset: 'Загрузка',
    playgroundStatus: 'строк',
    playgroundRows: 'строк',
    playgroundColumns: 'столбцов',
    yearsRange: 'Годы',
    rowActionPlayground: 'Событие rowActivate',
  },
}

export function ruRowWord(count: number): 'строка' | 'строки' | 'строк' {
  const n = Math.abs(Math.trunc(count))
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'строка'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'строки'
  return 'строк'
}

export function formatRowCount(locale: Locale, visible: number, total: number): string {
  if (locale === 'ru') {
    if (visible === total) return `${total} ${ruRowWord(total)}`
    return `${visible} из ${total} строк`
  }
  if (visible === total) return `${total} ${total === 1 ? 'row' : 'rows'}`
  return `${visible} of ${total} rows`
}

export function formatViewerStatus(locale: Locale, visible: number, total: number, hint: string): string {
  return `${formatRowCount(locale, visible, total)} · ${hint}`
}

export function formula1ViewerLabels(locale: Locale): Partial<TableLensLabels> {
  return {
    ...TABLELENS_LABELS[locale],
    rowHeader: locale === 'ru' ? 'Пилот' : 'Driver',
    allKinds: locale === 'ru' ? 'Все страны' : 'All nationalities',
    kindFilterAria: locale === 'ru' ? 'Фильтр по стране' : 'Filter by nationality',
  }
}

export function formula1TeamFilter(locale: Locale): { columnId: string; allLabel: string; ariaLabel: string } {
  return {
    columnId: 'constructor',
    allLabel: locale === 'ru' ? 'Все команды' : 'All teams',
    ariaLabel: locale === 'ru' ? 'Фильтр по команде' : 'Filter by team',
  }
}

export const TABLELENS_LABELS: Record<Locale, TableLensLabels> = {
  en: {
    searchPlaceholder: 'Search rows…',
    searchAria: 'Search',
    allGroups: 'All groups',
    allKinds: 'All kinds',
    groupFilterAria: 'Filter by group',
    kindFilterAria: 'Filter by kind',
    anomaliesOnly: 'Anomalies only',
    scaleLabel: 'Scale',
    scaleLinear: 'Linear',
    scaleLog: 'Log',
    modeCompact: 'Compact',
    modeExpanded: 'Expanded',
    rowHeader: 'Row',
    collapseRowAria: 'Collapse row',
    rangeFromAria: 'From',
    rangeToAria: 'To',
    emptyState: 'No rows match the current filters.',
  },
  ru: {
    searchPlaceholder: 'Поиск строк…',
    searchAria: 'Поиск',
    allGroups: 'Все группы',
    allKinds: 'Все виды',
    groupFilterAria: 'Фильтр по группе',
    kindFilterAria: 'Фильтр по виду',
    anomaliesOnly: 'Только аномалии',
    scaleLabel: 'Шкала',
    scaleLinear: 'Линейная',
    scaleLog: 'Log',
    modeCompact: 'Компактный',
    modeExpanded: 'Развёрнутый',
    rowHeader: 'Строка',
    collapseRowAria: 'Свернуть строку',
    rangeFromAria: 'От',
    rangeToAria: 'До',
    emptyState: 'Нет строк, соответствующих текущим фильтрам.',
  },
}

const RU_COLUMN_LABELS: Record<GallerySlug, Record<string, string>> = {
  'formula-1': {
    starts: 'Старты',
    wins: 'Победы',
    podiums: 'Подиумы',
    poles: 'Поулы',
    fastestLaps: 'Лучшие круги',
    points: 'Очки',
    dnfs: 'Сходы',
    winRate: 'Доля побед',
    pointsPerStart: 'Очки/старт',
    dnfRate: 'Доля сходов',
    nationality: 'Гражданство',
    constructor: 'Команда',
    championships: 'Титулы',
  },
  'jmix-framework': {
    loc: 'LOC',
    imports: 'Импорты',
    methods: 'Методы',
    sizeKb: 'Размер, КБ',
    commits: 'Коммиты',
    recentCommits: 'Недавние коммиты',
    authors: 'Авторы',
    package: 'Пакет',
    path: 'Путь',
  },
}

const RU_DATASETS: Record<GallerySlug, Omit<GalleryDataset, 'slug' | 'dataPath' | 'rowCount' | 'license' | 'licenseUrl' | 'sourceName' | 'sourceUrl'>> = {
  'formula-1': {
    title: 'Пилоты Формулы-1 всех времён',
    shortTitle: 'Формула-1',
    description:
      '794 реальных пилота Формулы-1 всех времён, ранжированных по числу стартов в карьере, с победами, подиумами, поулами, очками и долей сходов по данным F1DB.',
    attribution:
      'Источник: F1DB v2026.23.0 (https://github.com/f1db/f1db), снимок от 2026-12-26. Лицензия CC BY 4.0.',
    tags: ['автоспорт', 'метрики', 'CC BY 4.0'],
    notes: [
      'Каждая строка — один пилот. Группа — десятилетие дебюта; вид — гражданство.',
      'Ползунок «Годы» оставляет пилотов, чья карьера пересекается с выбранным интервалом, включая карьеры на стыке десятилетий.',
      'Доля побед, очки за старт и доля сходов рассчитаны по итогам карьеры из дампа F1DB.',
      'Снимок содержит каждого пилота с хотя бы одним стартом по полю F1DB totalRaceStarts, ранжированных по числу стартов в карьере.',
    ],
    columns: [
      { id: 'starts', label: 'Старты', note: 'Число стартов в Гран-при за карьеру.' },
      { id: 'wins', label: 'Победы', note: 'Число побед в гонках за карьеру.' },
      { id: 'podiums', label: 'Подиумы', note: 'Число финишей на подиуме за карьеру.' },
      { id: 'poles', label: 'Поулы', note: 'Число поул-позиций за карьеру.' },
      { id: 'fastestLaps', label: 'Лучшие круги', note: 'Число лучших кругов за карьеру.' },
      { id: 'points', label: 'Очки', note: 'Очки чемпионата за карьеру, включая половинные.' },
      { id: 'dnfs', label: 'Сходы', note: 'Старты, завершившиеся с positionText=DNF.' },
      { id: 'winRate', label: 'Доля побед', note: 'Победы, делённые на старты, в процентах.' },
      { id: 'pointsPerStart', label: 'Очки/старт', note: 'Очки за карьеру в пересчёте на один старт.' },
      { id: 'dnfRate', label: 'Доля сходов', note: 'Сходы, делённые на старты, в процентах.' },
      { id: 'nationality', label: 'Гражданство', note: 'Гражданство пилота по данным F1DB.' },
      { id: 'constructor', label: 'Команда', note: 'Основная команда по числу гонок.' },
      { id: 'championships', label: 'Титулы', note: 'Титулы чемпиона мира среди пилотов.' },
    ],
    anomalies: [
      {
        code: 'EXTRAORDINARY_WIN_RATE',
        tryThis:
          'Отсортируйте по столбцу «Доля побед» по убыванию. Пилоты с показателем от 25% и не менее чем 20 стартами отмечены информационным маркером — наглядный пример: Льюис Хэмилтон.',
      },
      {
        code: 'PODIUMS_WITHOUT_WINS',
        tryThis:
          'Включите «Только аномалии» и отсортируйте по подиумам. Хорошо видны пилоты с восемью и более подиумами без единой победы.',
      },
      {
        code: 'STARTS_WITHOUT_PODIUMS',
        tryThis:
          'Отсортируйте по стартам по убыванию и найдите предупреждающие маркеры у длинных карьер без подиумов (порог — 80 стартов).',
      },
      {
        code: 'HIGH_DNF_RATE',
        tryThis:
          'Отсортируйте по доле сходов. Критический маркер появляется, если у пилота с 40+ стартами доля сходов составляет 60% и выше.',
      },
    ],
  },
  'jmix-framework': {
    title: 'Jmix Framework',
    shortTitle: 'Jmix Framework',
    description:
      '250 самых крупных Java-классов основного исходного кода jmix-framework/jmix: LOC, импорты, методы, размер файла, churn в git и число авторов.',
    attribution:
      'Источник: jmix-framework/jmix @ 433c7d65e5e8 (2026-12-23), снимок от 2026-12-24. Apache-2.0.',
    tags: ['java', 'метрики репозитория', 'Apache-2.0'],
    notes: [
      'Каждая строка — один класс из src/main/java. Группа — Maven-модуль; вид — префикс Java-пакета.',
      'Выборка — 250 классов с наибольшим числом непустых строк кода, без package-info.java.',
      'Метрики git получены для зафиксированного коммита 433c7d65e5e879a2331cee88391ff60abfcea8a3.',
      'У JPA2Parser 23 128 LOC — намного больше остальных классов снимка. Переключите шкалу на P99, P95 или Log на панели, чтобы сразу раскрыть оставшиеся столбцы LOC и «Размер, КБ».',
    ],
    columns: [
      { id: 'loc', label: 'LOC', note: 'Число непустых строк кода.' },
      { id: 'imports', label: 'Импорты', note: 'Число операторов import.' },
      { id: 'methods', label: 'Методы', note: 'Число объявлений методов.' },
      { id: 'sizeKb', label: 'Размер, КБ', note: 'Размер исходного файла в килобайтах.' },
      { id: 'commits', label: 'Коммиты', note: 'Число git-коммитов, затрагивающих файл за всё время.' },
      { id: 'recentCommits', label: 'Недавние коммиты', note: 'Коммиты за последние 24 месяца.' },
      { id: 'authors', label: 'Авторы', note: 'Число различных авторов git.' },
      { id: 'package', label: 'Пакет', note: 'Имя Java-пакета.' },
      { id: 'path', label: 'Путь', note: 'Путь к исходнику относительно корня репозитория.' },
    ],
    anomalies: [
      {
        code: 'OVERSIZED_HIGH_COUPLING',
        tryThis:
          'Отсортируйте по LOC по убыванию. Классы с 800+ LOC и 25+ импортами отмечены критическим маркером — крайний случай: JPA2Parser с 23 128 LOC.',
      },
      {
        code: 'LARGE_FILE',
        tryThis: 'Отсортируйте по столбцу «Размер, КБ». Файлы крупнее 40 КБ показывают предупреждающий маркер.',
      },
      {
        code: 'HIGH_CHURN_HOTSPOT',
        tryThis:
          'Отсортируйте по недавним коммитам. Двенадцать и более коммитов за последние 24 месяца помечают очаг churn.',
      },
      {
        code: 'MANY_AUTHORS',
        tryThis: 'Отсортируйте по авторам. Восемь и более различных авторов дают информационный маркер.',
      },
    ],
  },
}

export function galleryDatasets(locale: Locale): GalleryDataset[] {
  if (locale === 'en') return GALLERY_DATASETS
  return GALLERY_DATASETS.map((dataset) => ({
    ...dataset,
    ...RU_DATASETS[dataset.slug],
  }))
}

export function getLocalizedGalleryDataset(slug: string, locale: Locale): GalleryDataset | undefined {
  return galleryDatasets(locale).find((dataset) => dataset.slug === slug)
}

export function localizeDatasetColumns(data: TableLensDataset, datasetUrl: string, locale: Locale): TableLensDataset {
  if (locale === 'en') return data
  const slug: GallerySlug | null = datasetUrl.includes('f1-drivers')
    ? 'formula-1'
    : datasetUrl.includes('jmix-metrics')
      ? 'jmix-framework'
      : null
  if (!slug) return data
  const labels = RU_COLUMN_LABELS[slug]
  return {
    ...data,
    columns: data.columns.map((column) => ({
      ...column,
      label: labels[column.id] ?? column.label,
    })),
  }
}

export const SITE_COPY: Record<
  Locale,
  { name: string; slogan: string; description: string }
> = {
  en: {
    name: 'Digitilius TableLens',
    slogan: 'Scan the whole table. Focus the row that matters.',
    description: 'A focus+context table visualization library for scannable metrics at scale.',
  },
  ru: {
    name: 'Digitilius TableLens',
    slogan: 'Просматривайте всю таблицу. Выделяйте строку, которая важна.',
    description: 'Библиотека визуализации таблиц focus+context для наглядного просмотра метрик в большом масштабе.',
  },
}

export interface DocsNavCopy {
  href: string
  label: string
}

export function docsSidebar(locale: Locale): DocsNavCopy[] {
  const labels =
    locale === 'ru'
      ? {
          '/docs': 'Обзор',
          '/docs/why': 'Зачем нужен TableLens',
          '/docs/getting-started': 'Начало работы',
          '/docs/concepts': 'Концепции',
          '/docs/api': 'Справочник API',
          '/docs/examples': 'Примеры',
          '/licensing': 'Лицензия',
        }
      : {
          '/docs': 'Overview',
          '/docs/why': 'Why TableLens',
          '/docs/getting-started': 'Getting Started',
          '/docs/concepts': 'Concepts',
          '/docs/api': 'API Reference',
          '/docs/examples': 'Examples',
          '/licensing': 'Licensing',
        }
  return (Object.keys(labels) as Array<keyof typeof labels>).map((href) => ({
    href: withLocale(href, locale),
    label: labels[href],
  }))
}
