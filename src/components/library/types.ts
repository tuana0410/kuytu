import { newId, todayISO } from '../../storage'

export type Status = 'reading' | 'want' | 'read'
export type Note = { id: string; date: string; text: string; page?: number }
export type Quote = { id: string; text: string; page?: number }

export type Book = {
  id: string
  title: string
  author: string
  genre: string
  pages: number | null
  currentPage: number
  status: Status
  rating: number
  color: string
  review: string
  notes: Note[]
  quotes: Quote[]
  addedOn: string
  finishedOn?: string
  cover?: string
  shelf: string
}

/** tarih (YYYY-MM-DD) -> o gün okunan sayfa */
export type ReadLog = Record<string, number>

export type ShelfTheme = 'pastel' | 'bloom' | 'cocoa' | 'ink' | 'wood' | 'night' | 'oak' | 'rose'
export type GroupBy = 'shelf' | 'status' | 'genre' | 'rating' | 'author'

export type LibSettings = {
  shelfTheme: ShelfTheme
  size: 'S' | 'M' | 'L'
  decor: boolean
  accent: string
  goal: number
  groupBy: GroupBy
}

export const DEFAULT_SETTINGS: LibSettings = {
  shelfTheme: 'pastel',
  size: 'M',
  decor: true,
  accent: '#bfe3f7',
  goal: 24,
  groupBy: 'status',
}

export const SPINE_COLORS = ['#b8324f', '#2f5d8a', '#2e6b4f', '#c9a227', '#5b3a8c', '#1f1a1c', '#d9774a', '#7a8c3e', '#e6d3b3', '#8c2f2f']

export const ACCENTS = [
  { name: 'Gök', value: '#bfe3f7' },
  { name: 'Pembe', value: '#f9c6d3' },
  { name: 'Lavanta', value: '#d6c8f5' },
  { name: 'Nane', value: '#c3efd2' },
]

export const THEMES: { key: ShelfTheme; name: string; wall: string; plank: string }[] = [
  { key: 'pastel', name: 'Gece mavisi', wall: '#262849', plank: '#bfe3f7' },
  { key: 'bloom', name: 'Turkuaz', wall: '#2f6f68', plank: '#f7b538' },
  { key: 'cocoa', name: 'Kakao', wall: '#1f161d', plank: '#4a342c' },
  { key: 'ink', name: 'Mürekkep', wall: '#1a172c', plank: '#ffffff' },
  { key: 'wood', name: 'Koyu ahşap', wall: '#2a1d1a', plank: '#6b4428' },
  { key: 'night', name: 'Gece', wall: '#141a2e', plank: '#2f3a5c' },
  { key: 'oak', name: 'Açık meşe', wall: '#efe3cf', plank: '#b98c55' },
  { key: 'rose', name: 'Gül', wall: '#3a1f2b', plank: '#b54f78' },
]

export const STATUS_LABEL: Record<Status, string> = {
  reading: 'Okuyorum',
  want: 'Sıradakiler',
  read: 'Okuduklarım',
}

function hash(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}
export const hashOf = hash

/** Eski sürümde kaydedilmiş kitapları ({title, author, note, read}) yeni yapıya çevirir. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalize(raw: any): Book {
  const id = typeof raw?.id === 'string' ? raw.id : newId()
  const status: Status = raw?.status ?? (raw?.read ? 'read' : 'want')
  const pages = Number.isFinite(raw?.pages) && raw.pages > 0 ? raw.pages : null
  return {
    id,
    title: String(raw?.title ?? 'Adsız kitap'),
    author: String(raw?.author ?? ''),
    genre: String(raw?.genre ?? ''),
    pages,
    currentPage: Number.isFinite(raw?.currentPage) ? raw.currentPage : 0,
    status,
    rating: Number.isFinite(raw?.rating) ? raw.rating : 0,
    color: raw?.color || SPINE_COLORS[hash(id) % SPINE_COLORS.length],
    review: String(raw?.review ?? raw?.note ?? ''),
    notes: Array.isArray(raw?.notes) ? raw.notes : [],
    quotes: Array.isArray(raw?.quotes) ? raw.quotes : [],
    addedOn: raw?.addedOn ?? todayISO(),
    finishedOn: raw?.finishedOn,
    cover: typeof raw?.cover === 'string' ? raw.cover : undefined,
    shelf: typeof raw?.shelf === 'string' ? raw.shelf : '',
  }
}

export function progress(b: Book): number {
  if (b.status === 'read') return 100
  if (!b.pages) return 0
  return Math.min(100, Math.round((b.currentPage / b.pages) * 100))
}

/** Bugün ya da dün biten ardışık okuma günü sayısı. */
export function streak(log: ReadLog): number {
  const d = new Date()
  const iso = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
  if (!log[iso(d)]) d.setDate(d.getDate() - 1)
  let n = 0
  while (log[iso(d)] > 0) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/** Vurgu rengini tüm uygulamaya uygular. */
export function applyAccent(color: string) {
  document.documentElement.style.setProperty('--accent', color)
}

export function loadAccentOnStart() {
  try {
    const raw = localStorage.getItem('rafta:libSettings')
    const a = raw ? JSON.parse(raw).accent : undefined
    applyAccent(ACCENTS.some((x) => x.value === a) ? a : DEFAULT_SETTINGS.accent)
  } catch {
    /* yoksay */
  }
}
