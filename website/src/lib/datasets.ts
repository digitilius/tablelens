export type GallerySlug = 'formula-1' | 'jmix-framework'

export interface GalleryColumnGuide {
  id: string
  label: string
  note: string
}

export interface GalleryDataset {
  slug: GallerySlug
  title: string
  shortTitle: string
  description: string
  dataPath: string
  rowCount: number
  license: string
  licenseUrl: string
  attribution: string
  sourceName: string
  sourceUrl: string
  tags: string[]
  notes: string[]
  columns: GalleryColumnGuide[]
  anomalies: { code: string; tryThis: string }[]
}

export const GALLERY_DATASETS: GalleryDataset[] = [
  {
    slug: 'formula-1',
    title: 'Formula 1 All-Time Drivers',
    shortTitle: 'Formula 1',
    description:
      '794 real all-time Formula 1 drivers ranked by career starts, with wins, podiums, poles, points, and DNF rates from F1DB.',
    dataPath: '/data/f1-drivers.json',
    rowCount: 794,
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution:
      'Source: F1DB v2026.23.0 (https://github.com/f1db/f1db), snapshot 2026-12-26. Licensed under CC BY 4.0.',
    sourceName: 'F1DB',
    sourceUrl: 'https://github.com/f1db/f1db/releases/tag/v2026.23.0',
    tags: ['motorsport', 'metrics', 'CC BY 4.0'],
    notes: [
      'Each row is one driver. Group is the debut decade; kind is nationality.',
      'The Years slider keeps drivers whose careers overlap the selected interval, including careers that span decades.',
      'Win rate, points per start, and DNF rate are derived from career totals in the F1DB dump.',
      'The snapshot includes every driver with at least one F1DB totalRaceStarts, ranked by career starts.',
    ],
    columns: [
      { id: 'starts', label: 'Starts', note: 'Career Grand Prix starts.' },
      { id: 'wins', label: 'Wins', note: 'Career race wins.' },
      { id: 'podiums', label: 'Podiums', note: 'Career podium finishes.' },
      { id: 'poles', label: 'Poles', note: 'Career pole positions.' },
      { id: 'fastestLaps', label: 'Fastest laps', note: 'Career fastest laps.' },
      { id: 'points', label: 'Points', note: 'Career championship points, including half-points.' },
      { id: 'dnfs', label: 'DNFs', note: 'Starts that ended with positionText=DNF.' },
      { id: 'winRate', label: 'Win rate', note: 'Wins divided by starts, as a percentage.' },
      { id: 'pointsPerStart', label: 'Pts/start', note: 'Career points per start.' },
      { id: 'dnfRate', label: 'DNF rate', note: 'DNFs divided by starts, as a percentage.' },
      { id: 'nationality', label: 'Nationality', note: 'Driver nationality from F1DB.' },
      { id: 'constructor', label: 'Constructor', note: 'Primary constructor by race count.' },
      { id: 'championships', label: 'Titles', note: 'World Drivers’ Championship titles.' },
    ],
    anomalies: [
      {
        code: 'EXTRAORDINARY_WIN_RATE',
        tryThis: 'Sort by Win rate descending. Drivers at or above 25% with at least 20 starts carry an info marker — Lewis Hamilton is a clear example.',
      },
      {
        code: 'PODIUMS_WITHOUT_WINS',
        tryThis: 'Enable Anomalies only, then sort by Podiums. Drivers with eight or more podiums and zero wins stand out.',
      },
      {
        code: 'STARTS_WITHOUT_PODIUMS',
        tryThis: 'Sort by Starts descending and look for warning markers on long careers with no podiums (threshold 80 starts).',
      },
      {
        code: 'HIGH_DNF_RATE',
        tryThis: 'Sort by DNF rate. A critical marker appears when a driver with 40+ starts has a DNF rate of 60% or higher.',
      },
    ],
  },
  {
    slug: 'jmix-framework',
    title: 'Jmix Framework',
    shortTitle: 'Jmix Framework',
    description:
      '250 largest main-source Java classes in jmix-framework/jmix, with LOC, imports, methods, file size, git churn, and authors.',
    dataPath: '/data/jmix-metrics.json',
    rowCount: 250,
    license: 'Apache-2.0',
    licenseUrl: 'https://www.apache.org/licenses/LICENSE-2.0',
    attribution:
      'Source: jmix-framework/jmix @ 433c7d65e5e8 (2026-12-23), snapshot 2026-12-24. Apache-2.0.',
    sourceName: 'jmix-framework/jmix',
    sourceUrl: 'https://github.com/jmix-framework/jmix',
    tags: ['java', 'repository metrics', 'Apache-2.0'],
    notes: [
      'Each row is one src/main/java class. Group is the Maven module; kind is the Java package prefix.',
      'Selection is the top 250 classes by non-blank lines of code, excluding package-info.java.',
      'Git metrics come from the pinned commit 433c7d65e5e879a2331cee88391ff60abfcea8a3.',
      'JPA2Parser is 23,128 LOC, far above the rest of this snapshot. Switch Scale to P99, P95, or Log in the toolbar to open up the remaining LOC and Size KB bars immediately.',
    ],
    columns: [
      { id: 'loc', label: 'LOC', note: 'Non-blank lines of code.' },
      { id: 'imports', label: 'Imports', note: 'Import statement count.' },
      { id: 'methods', label: 'Methods', note: 'Method declaration count.' },
      { id: 'sizeKb', label: 'Size KB', note: 'Source file size in kilobytes.' },
      { id: 'commits', label: 'Commits', note: 'Lifetime git commits touching the file.' },
      { id: 'recentCommits', label: 'Recent commits', note: 'Commits in the last 24 months.' },
      { id: 'authors', label: 'Authors', note: 'Distinct git authors.' },
      { id: 'package', label: 'Package', note: 'Java package name.' },
      { id: 'path', label: 'Path', note: 'Repository-relative source path.' },
    ],
    anomalies: [
      {
        code: 'OVERSIZED_HIGH_COUPLING',
        tryThis: 'Sort by LOC descending. Classes with 800+ LOC and 25+ imports carry a critical marker — JPA2Parser is the extreme case at 23,128 LOC.',
      },
      {
        code: 'LARGE_FILE',
        tryThis: 'Sort by Size KB. Files larger than 40 KB show a warning marker.',
      },
      {
        code: 'HIGH_CHURN_HOTSPOT',
        tryThis: 'Sort by Recent commits. Twelve or more commits in the last 24 months flag a churn hotspot.',
      },
      {
        code: 'MANY_AUTHORS',
        tryThis: 'Sort by Authors. Eight or more distinct authors raise an info marker.',
      },
    ],
  },
]

export function getGalleryDataset(slug: string): GalleryDataset | undefined {
  return GALLERY_DATASETS.find((d) => d.slug === slug)
}

export function rowCountForDatasetUrl(datasetUrl: string): number | undefined {
  return GALLERY_DATASETS.find((dataset) => datasetUrl.includes(dataset.dataPath) || datasetUrl.endsWith(dataset.dataPath))
    ?.rowCount
}

export function galleryStaticPaths() {
  return GALLERY_DATASETS.map((d) => ({ params: { slug: d.slug } }))
}

export function toTableLensPayload(raw: unknown): { columns: unknown; rows: unknown } {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Dataset JSON must be an object')
  }
  const file = raw as { columns?: unknown; rows?: unknown }
  return { columns: file.columns, rows: file.rows }
}
