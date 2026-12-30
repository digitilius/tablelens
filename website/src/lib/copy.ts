import type { Locale } from './i18n'

export interface HomeCopy {
  title: string
  description: string
  openGallery: string
  getStarted: string
  embedTitle: string
  whyTitle: string
  whyBody: string
  compareNeed: string
  comparePaged: string
  compareGrid: string
  compareLens: string
  compareRows: [string, string, string, string]
  compareMagnitudes: [string, string, string, string]
  compareInspect: [string, string, string, string]
  compareEmbed: [string, string, string, string]
  compareCost: [string, string, string, string]
  capabilitiesTitle: string
  capabilities: { title: string; body: string }[]
  galleryTitle: string
  galleryBody: string
  rowsLabel: string
  quickStartTitle: string
  quickStartBody: string
}

export interface GalleryIndexCopy {
  title: string
  description: string
  heading: string
  lede: string
  rowsLabel: string
  openDemo: string
}

export interface GalleryDetailCopy {
  back: string
  notesTitle: string
  columnsTitle: string
  anomaliesTitle: string
}

export interface PlaygroundCopy {
  title: string
  description: string
  heading: string
  lede: string
  controlsAria: string
  preset: string
  presetAria: string
  upload: string
  uploadHint: string
  inline: string
  inlineAria: string
  apply: string
  viewTitle: string
  theme: string
  mode: string
  scale: string
  clipPercentile: string
  customClip: string
  customClipOption: string
  logAria: string
  eventLog: string
  diagnostics: string
}

export interface DocsIndexCopy {
  title: string
  description: string
  heading: string
  lede: string
  body: string
  cards: { href: string; title: string; body: string }[]
}

export interface DocsGettingStartedCopy {
  title: string
  description: string
  heading: string
  lede: string
  toc: { id: string; label: string }[]
  install: string
  css: string
  cssBody: string
  data: string
  dataBody: string
  viewer: string
  viewerBody: string
  events: string
  eventsBody: string
  cleanup: string
  cleanupBody: string
}

export interface DocsConceptsCopy {
  title: string
  description: string
  heading: string
  lede: string
  toc: { id: string; label: string }[]
  datasetTitle: string
  datasetP1: string
  datasetP2: string
  focusTitle: string
  focusP1: string
  focusP2: string
  sortTitle: string
  sortP1: string
  sortP2: string
  scalingTitle: string
  scalingP1: string
  scalingP2: string
  scalingP3: string
  anomaliesTitle: string
  anomaliesBody: string
  themesTitle: string
  themesBody: string
}

export interface DocsApiCopy {
  title: string
  description: string
  heading: string
  lede: string
  toc: { id: string; label: string }[]
  exportsTitle: string
  values: string
  types: string
  stylesheet: string
  viewerKind: string
  viewerBody: string
  viewerItems: string[]
  validateKind: string
  validateBody: string
  errorKind: string
  errorBody: string
  defaultsKind: string
  modelTitle: string
  modelItems: string[]
  eventsTitle: string
  scalingTitle: string
  scalingBody: string
  scalingItems: string[]
  scalingP2: string
  themingTitle: string
  themingBody: string
  themingThemes: string
  cspTitle: string
  cspBody: string
  cspExamples: string
}

export interface DocsExamplesCopy {
  title: string
  description: string
  heading: string
  ledeBeforePlayground: string
  playground: string
  ledeMid: string
  gallery: string
  ledeAfter: string
  toc: { id: string; label: string }[]
  themesTitle: string
  filterTitle: string
  jsonTitle: string
  jsonBody: string
  cspTitle: string
  cspBody: string
}

export interface TechnologyCopy {
  title: string
  description: string
  heading: string
  lede: string
  originTitle: string
  originP1: string
  originP2: string
  originPaper: string
  encodingTitle: string
  encodingP1: string
  encodingP2: string
  barsTitle: string
  barsP1: string
  barsP2: string
  barsP3: string
  anomaliesTitle: string
  anomaliesP1: string
  anomaliesP2: string
  architectureTitle: string
  architectureP1: string
  architectureP2: string
  architectureApi: string
  architectureAfter: string
}

export interface LicensingCopy {
  title: string
  description: string
  heading: string
  summaryBefore: string
  summaryLicense: string
  summaryAfter: string
  toc: { id: string; label: string }[]
  overviewTitle: string
  overviewP1Before: string
  overviewRepo: string
  overviewP1After: string
  overviewFullText: string
  overviewLicenseLink: string
  overviewP2: string
  permissionsTitle: string
  permissions: string[]
  permissionsBody: string
  embeddingTitle: string
  embeddingBody: string
  copyrightTitle: string
  copyrightBefore: string
  datasetsTitle: string
  datasetsIntro: string
  f1Title: string
  f1Before: string
  f1After: string
  jmixTitle: string
  jmixBefore: string
  jmixMid: string
  jmixAfter: string
  datasetsFiles: string
}

export const HOME_COPY: Record<Locale, HomeCopy> = {
  en: {
    title: 'Digitilius TableLens',
    description:
      'A focus+context table visualization library for scannable metrics at scale. Scan the whole table. Focus the row that matters.',
    openGallery: 'Open gallery',
    getStarted: 'Get started',
    embedTitle: 'Formula 1 all-time drivers',
    whyTitle: 'Why a Table Lens',
    whyBody:
      'Paginated tables hide the distribution. Heavy data grids add virtualization, plugins, and bundle weight. A focus+context Table Lens keeps a long ranking scannable as micro-bars, then expands the row you inspect. Compact 18px strips fit far more rows on screen than a normal table, but hundreds of rows still need scrolling.',
    compareNeed: 'Need',
    comparePaged: 'Paginated HTML table',
    compareGrid: 'Heavy data grid',
    compareLens: 'TableLens',
    compareRows: [
      'Scan hundreds of rows',
      'Page 1 of N; ranking context is lost',
      'Possible with virtualization',
      '18px strips fit far more rows per screen; you still scroll',
    ],
    compareMagnitudes: [
      'Compare magnitudes',
      'Read numbers cell by cell',
      'Usually still numeric cells',
      'Per-column micro-bars with linear, percentile-clipped, or log scaling',
    ],
    compareInspect: [
      'Inspect one record',
      'Open a detail pane or next page',
      'Row expanders and custom renderers',
      'Focal expansion in place, with the rest of the table still visible',
    ],
    compareEmbed: [
      'Embed in a strict webview',
      'Easy, but limited scanning',
      'Often needs inline styles or eval-like helpers',
      'createElement / textContent / CSSOM only',
    ],
    compareCost: ['Runtime cost', 'Low', 'Large dependency graph', 'Zero runtime dependencies, ~10.5 kB gzip JS'],
    capabilitiesTitle: 'Core capabilities',
    capabilities: [
      {
        title: 'Focus + context',
        body: 'Compact strip rows keep hundreds of entries scannable with readable labels and category values. Click or keyboard-focus a row to expand badges, formatted values, and anomaly detail.',
      },
      {
        title: 'Sort and filter',
        body: 'Column headers cycle sort order. The toolbar searches labels and values, filters by group or kind, and can show anomalies only.',
      },
      {
        title: 'Zero runtime dependencies',
        body: 'The library is framework-free TypeScript and DOM. The published package has no runtime dependencies and ships ESM plus a stylesheet.',
      },
      {
        title: 'Strict CSP',
        body: 'The viewer builds DOM with createElement and textContent. Dynamic bar widths are applied through CSSOM, so a strict VS Code webview CSP can allow the widget.',
      },
      {
        title: 'About 10.5 kB gzip',
        body: 'The production JavaScript bundle is about 10.5 kB gzip. Styles add roughly 2.7 kB gzip. There is no charting runtime to download.',
      },
      {
        title: 'TypeScript API',
        body: 'validateTableLensData, typed events, diagnostics, and --tl-* theme tokens make the viewer straightforward to embed in apps and webviews.',
      },
    ],
    galleryTitle: 'Gallery',
    galleryBody: 'Two real open datasets ship with the site. Each gallery page mounts the live viewer.',
    rowsLabel: 'rows',
    quickStartTitle: 'Quick start',
    quickStartBody:
      'Install @digitilius/tablelens, validate a dataset, and mount TableLensViewer on a container element.',
  },
  ru: {
    title: 'Digitilius TableLens',
    description:
      'Библиотека визуализации таблиц focus+context для наглядного просмотра метрик в большом масштабе. Просматривайте всю таблицу. Выделяйте строку, которая важна.',
    openGallery: 'Открыть галерею',
    getStarted: 'Начать работу',
    embedTitle: 'Пилоты Формулы-1 всех времён',
    whyTitle: 'Зачем нужен Table Lens',
    whyBody:
      'Таблицы с пагинацией скрывают распределение. Тяжёлые data grid добавляют виртуализацию, плагины и вес бандла. Table Lens сжимает соседние строки в микростолбцы, чтобы длинный рейтинг можно было просматривать, а затем раскрывает строку, которую вы изучаете. Полосы высотой 18px помещают на экран гораздо больше строк, чем обычная таблица, но сотни строк всё равно приходится прокручивать.',
    compareNeed: 'Задача',
    comparePaged: 'HTML-таблица с пагинацией',
    compareGrid: 'Тяжёлый data grid',
    compareLens: 'TableLens',
    compareRows: [
      'Просмотреть сотни строк',
      'Страница 1 из N; контекст рейтинга теряется',
      'Возможно при виртуализации',
      'Полосы 18px помещают на экран гораздо больше строк; прокрутка остаётся',
    ],
    compareMagnitudes: [
      'Сравнить величины',
      'Читать числа ячейка за ячейкой',
      'Обычно всё ещё числовые ячейки',
      'Микростолбцы по столбцам с линейной, процентильной или логарифмической шкалой',
    ],
    compareInspect: [
      'Изучить одну запись',
      'Открыть панель деталей или следующую страницу',
      'Раскрытие строк и свои рендереры',
      'Раскрытие фокусной строки на месте, остальная таблица остаётся видимой',
    ],
    compareEmbed: [
      'Встроить в строгий webview',
      'Просто, но обзор ограничен',
      'Часто нужны inline-стили или eval-подобные помощники',
      'Только createElement / textContent / CSSOM',
    ],
    compareCost: [
      'Стоимость runtime',
      'Низкая',
      'Большой граф зависимостей',
      'Без runtime-зависимостей, ~10,5 КБ gzip JS',
    ],
    capabilitiesTitle: 'Основные возможности',
    capabilities: [
      {
        title: 'Focus + context',
        body: 'Компактные строки-полосы позволяют просматривать сотни записей с читаемыми подписями и значениями категорий. Щелчок или фокус с клавиатуры раскрывает бейджи, отформатированные значения и детали аномалий.',
      },
      {
        title: 'Сортировка и фильтрация',
        body: 'Заголовки столбцов циклически меняют порядок сортировки. Панель ищет по подписям и значениям, фильтрует по группе или виду и может показать только аномалии.',
      },
      {
        title: 'Без runtime-зависимостей',
        body: 'Библиотека — это TypeScript и DOM без фреймворка. Опубликованный пакет не имеет runtime-зависимостей и поставляет ESM вместе с таблицей стилей.',
      },
      {
        title: 'Строгий CSP',
        body: 'Просмотрщик строит DOM через createElement и textContent. Динамическая ширина столбцов задаётся через CSSOM, поэтому строгий CSP webview VS Code может разрешить виджет.',
      },
      {
        title: 'Около 10,5 КБ gzip',
        body: 'Продакшен-бандл JavaScript занимает около 10,5 КБ gzip. Стили добавляют примерно 2,7 КБ gzip. Отдельный runtime для графиков скачивать не нужно.',
      },
      {
        title: 'TypeScript API',
        body: 'validateTableLensData, типизированные события, диагностика и токены темы --tl-* упрощают встраивание просмотрщика в приложения и webview.',
      },
    ],
    galleryTitle: 'Галерея',
    galleryBody: 'Вместе с сайтом поставляются два реальных открытых набора данных. На каждой странице галереи запускается живой просмотрщик.',
    rowsLabel: 'строк',
    quickStartTitle: 'Быстрый старт',
    quickStartBody:
      'Установите @digitilius/tablelens, проверьте набор данных и смонтируйте TableLensViewer на контейнерном элементе.',
  },
}

export const GALLERY_INDEX_COPY: Record<Locale, GalleryIndexCopy> = {
  en: {
    title: 'Gallery',
    description:
      'Live Digitilius TableLens demos on real attributed datasets — Formula 1 all-time drivers and the Jmix Framework repository.',
    heading: 'Gallery',
    lede: 'Two interactive demos built on committed, attributed snapshots. Each page loads only its own dataset JSON.',
    rowsLabel: 'rows',
    openDemo: 'Open demo',
  },
  ru: {
    title: 'Галерея',
    description:
      'Живые демонстрации Digitilius TableLens на реальных наборах данных с указанием источников — пилоты Формулы-1 всех времён и репозиторий Jmix Framework.',
    heading: 'Галерея',
    lede: 'Две интерактивные демонстрации на зафиксированных снимках с указанием источников. Каждая страница загружает только свой JSON.',
    rowsLabel: 'строк',
    openDemo: 'Открыть демо',
  },
}

export const GALLERY_DETAIL_COPY: Record<Locale, GalleryDetailCopy> = {
  en: {
    back: '← Gallery',
    notesTitle: 'Dataset notes',
    columnsTitle: 'Column guide',
    anomaliesTitle: 'Anomalies to try',
  },
  ru: {
    back: '← Галерея',
    notesTitle: 'Заметки о наборе данных',
    columnsTitle: 'Справочник столбцов',
    anomaliesTitle: 'Аномалии, которые стоит проверить',
  },
}

export const PLAYGROUND_COPY: Record<Locale, PlaygroundCopy> = {
  en: {
    title: 'Playground',
    description:
      'Digitilius TableLens playground — dataset presets, JSON upload, validation, theme, mode, scale, and clip percentile switches, and an event log.',
    heading: 'Playground',
    lede: 'Load a real preset or paste a TableLensDataset. Validation runs in the browser with validateTableLensData. Nothing is uploaded to a server.',
    controlsAria: 'Dataset and view controls',
    preset: 'Preset',
    presetAria: 'Dataset preset',
    upload: 'Upload dataset JSON',
    uploadHint: 'Client-side only — the file is read locally.',
    inline: 'Inline dataset JSON',
    inlineAria: 'Dataset JSON',
    apply: 'Apply dataset',
    viewTitle: 'Theme, mode, and scale',
    theme: 'Theme',
    mode: 'Mode',
    scale: 'Scale',
    clipPercentile: 'Clip percentile',
    customClip: 'Custom clip',
    customClipOption: 'custom',
    logAria: 'Event log and diagnostics',
    eventLog: 'Event log',
    diagnostics: 'Diagnostics',
  },
  ru: {
    title: 'Песочница',
    description:
      'Песочница Digitilius TableLens — пресеты наборов данных, загрузка JSON, проверка, переключатели темы, режима, шкалы и процентиля отсечения, а также журнал событий.',
    heading: 'Песочница',
    lede: 'Загрузите реальный пресет или вставьте TableLensDataset. Проверка выполняется в браузере с помощью validateTableLensData. На сервер ничего не отправляется.',
    controlsAria: 'Набор данных и параметры вида',
    preset: 'Пресет',
    presetAria: 'Пресет набора данных',
    upload: 'Загрузить JSON набора данных',
    uploadHint: 'Только на стороне клиента — файл читается локально.',
    inline: 'JSON набора данных',
    inlineAria: 'JSON набора данных',
    apply: 'Применить набор данных',
    viewTitle: 'Тема, режим и шкала',
    theme: 'Тема',
    mode: 'Режим',
    scale: 'Шкала',
    clipPercentile: 'Процентиль отсечения',
    customClip: 'Свой процентиль',
    customClipOption: 'свой',
    logAria: 'Журнал событий и диагностика',
    eventLog: 'Журнал событий',
    diagnostics: 'Диагностика',
  },
}

export const DOCS_INDEX_COPY: Record<Locale, DocsIndexCopy> = {
  en: {
    title: 'Documentation',
    description:
      'Digitilius TableLens v0.1.0 documentation — purpose, installation, concepts, API reference, examples, and licensing.',
    heading: 'Documentation',
    lede: '@digitilius/tablelens is a framework-free TypeScript/DOM library for focus+context tables. Install it from npm, import the stylesheet, validate a dataset, and mount TableLensViewer.',
    body: 'These docs describe the public v0.1.0 API exported from src/index.ts. The library is Apache-2.0 open source with zero runtime dependencies.',
    cards: [
      {
        href: '/docs/why',
        title: 'Why TableLens',
        body: 'The problem it solves, how to read a long metric table, and when a plain table or chart is better.',
      },
      {
        href: '/docs/getting-started',
        title: 'Getting Started',
        body: 'Install the package, mount a viewer, handle events, and tear down cleanly.',
      },
      {
        href: '/docs/concepts',
        title: 'Concepts',
        body: 'Dataset model, focus+context rows, sort and filter, themes, and anomalies.',
      },
      {
        href: '/docs/api',
        title: 'API Reference',
        body: 'TableLensViewer, validators, types, events, and --tl-* tokens.',
      },
      {
        href: '/docs/examples',
        title: 'Examples',
        body: 'Themes, events, VS Code webview CSP, and gallery dataset loading.',
      },
      {
        href: '/licensing',
        title: 'Licensing',
        body: 'Apache-2.0 terms and gallery dataset attribution.',
      },
      {
        href: '/playground',
        title: 'Playground',
        body: 'Experiment with presets, JSON upload, themes, modes, and the event log.',
      },
    ],
  },
  ru: {
    title: 'Документация',
    description:
      'Документация Digitilius TableLens v0.1.0 — назначение, установка, концепции, справочник API, примеры и лицензия.',
    heading: 'Документация',
    lede: '@digitilius/tablelens — библиотека TypeScript/DOM без фреймворка для таблиц focus+context. Установите её из npm, подключите таблицу стилей, проверьте набор данных и смонтируйте TableLensViewer.',
    body: 'Документация описывает публичный API v0.1.0, экспортируемый из src/index.ts. Библиотека распространяется как open source по Apache-2.0 и не имеет runtime-зависимостей.',
    cards: [
      {
        href: '/docs/why',
        title: 'Зачем нужен TableLens',
        body: 'Какую задачу решает библиотека, как читать длинную таблицу метрик и когда лучше обычная таблица или график.',
      },
      {
        href: '/docs/getting-started',
        title: 'Начало работы',
        body: 'Установите пакет, смонтируйте просмотрщик, обработайте события и корректно завершите работу.',
      },
      {
        href: '/docs/concepts',
        title: 'Концепции',
        body: 'Модель набора данных, строки focus+context, сортировка и фильтрация, темы и аномалии.',
      },
      {
        href: '/docs/api',
        title: 'Справочник API',
        body: 'TableLensViewer, валидаторы, типы, события и токены --tl-*.',
      },
      {
        href: '/docs/examples',
        title: 'Примеры',
        body: 'Темы, события, CSP webview VS Code и загрузка наборов данных галереи.',
      },
      {
        href: '/licensing',
        title: 'Лицензия',
        body: 'Условия Apache-2.0 и указание источников наборов данных галереи.',
      },
      {
        href: '/playground',
        title: 'Песочница',
        body: 'Экспериментируйте с пресетами, загрузкой JSON, темами, режимами и журналом событий.',
      },
    ],
  },
}

export const DOCS_GETTING_STARTED_COPY: Record<Locale, DocsGettingStartedCopy> = {
  en: {
    title: 'Getting Started',
    description:
      'Install @digitilius/tablelens, validate a dataset, mount TableLensViewer, subscribe to events, and destroy the instance.',
    heading: 'Getting Started',
    lede: 'Requires Node >=20.19 for tooling. The published package is ESM only.',
    toc: [
      { id: 'install', label: 'Install' },
      { id: 'css', label: 'Stylesheet' },
      { id: 'data', label: 'Dataset' },
      { id: 'viewer', label: 'Viewer' },
      { id: 'events', label: 'Events' },
      { id: 'cleanup', label: 'Cleanup' },
    ],
    install: 'Install',
    css: 'Import the stylesheet',
    cssBody: 'The viewer expects the bundled CSS so compact strips, bars, and themes render correctly.',
    data: 'Validate a dataset',
    dataBody:
      'A TableLensDataset has columns and rows. Call validateTableLensData to catch duplicate ids, unknown columns, and non-finite metrics before mount. The viewer constructor validates again.',
    viewer: 'Mount TableLensViewer',
    viewerBody:
      'Pass a live HTMLElement container and the dataset. Optional fields include theme, mode, showToolbar, showGroupFilter, rangeFilter, multiFocus, compactLabels, rowActionLabel, labels, scaleMode, clipPercentile, scaleScope, sort, and filter. Call setRangeFilter(min, max) or getRangeFilter() after mount.',
    events: 'Listen for events',
    eventsBody: 'Subscribe with viewer.on(event, handler). The method returns an unsubscribe function.',
    cleanup: 'Destroy',
    cleanupBody: 'Call destroy() before removing the container. Later method calls throw DESTROYED.',
  },
  ru: {
    title: 'Начало работы',
    description:
      'Установите @digitilius/tablelens, проверьте набор данных, смонтируйте TableLensViewer, подпишитесь на события и уничтожьте экземпляр.',
    heading: 'Начало работы',
    lede: 'Для инструментов требуется Node >=20.19. Опубликованный пакет поставляется только как ESM.',
    toc: [
      { id: 'install', label: 'Установка' },
      { id: 'css', label: 'Таблица стилей' },
      { id: 'data', label: 'Набор данных' },
      { id: 'viewer', label: 'Просмотрщик' },
      { id: 'events', label: 'События' },
      { id: 'cleanup', label: 'Очистка' },
    ],
    install: 'Установка',
    css: 'Подключите таблицу стилей',
    cssBody: 'Просмотрщику нужен комплектный CSS, чтобы компактные полосы, столбцы и темы отображались корректно.',
    data: 'Проверьте набор данных',
    dataBody:
      'У TableLensDataset есть columns и rows. Вызовите validateTableLensData, чтобы до монтирования поймать повторяющиеся id, неизвестные столбцы и нечисловые метрики. Конструктор просмотрщика проверяет данные повторно.',
    viewer: 'Смонтируйте TableLensViewer',
    viewerBody:
      'Передайте живой контейнер HTMLElement и набор данных. Необязательные поля: theme, mode, showToolbar, showGroupFilter, rangeFilter, multiFocus, compactLabels, rowActionLabel, labels, scaleMode, clipPercentile, scaleScope, sort и filter. После монтирования можно вызвать setRangeFilter(min, max) или getRangeFilter().',
    events: 'Подпишитесь на события',
    eventsBody: 'Подписка выполняется через viewer.on(event, handler). Метод возвращает функцию отписки.',
    cleanup: 'Уничтожение',
    cleanupBody: 'Вызовите destroy() до удаления контейнера. Последующие вызовы методов бросают DESTROYED.',
  },
}
