import type { Book, LibSettings } from './types'
import { hashOf } from './types'

const SIZE = { S: 0.82, M: 1, L: 1.18 }
export type ShelfView = 'spines' | 'covers'

/** Açık renkli sırtlarda yazı koyu olsun. */
function textOn(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  return r * 0.299 + g * 0.587 + b * 0.114 > 160 ? '#1f1a1c' : '#fdf6ee'
}

type HoverFn = (b: Book, r: DOMRect | null) => void

export function Spine({ book, size, index, faceOut, onClick, onHover }: { book: Book; size: LibSettings['size']; index: number; faceOut: boolean; onClick: () => void; onHover: HoverFn }) {
  const f = SIZE[size]
  const pages = book.pages ?? 250
  const h = Math.round((118 + (hashOf(book.id) % 5) * 9) * f)
  const w = faceOut ? Math.round(h * 0.66) : Math.round((20 + Math.min(pages, 900) / 26) * f)
  const style = hashOf(book.id + 'x') % 3
  const events = {
    onClick,
    onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => onHover(book, e.currentTarget.getBoundingClientRect()),
    onMouseLeave: () => onHover(book, null),
    onFocus: (e: React.FocusEvent<HTMLButtonElement>) => onHover(book, e.currentTarget.getBoundingClientRect()),
    onBlur: () => onHover(book, null),
  }
  if (faceOut) {
    return (
      <button className="faceout" style={{ width: w, height: h, background: book.color, animationDelay: Math.min(index, 20) * 35 + 'ms' }} aria-label={book.title} {...events}>
        {book.cover ? <img src={book.cover} alt="" loading="lazy" /> : <span className="faceout-title" style={{ color: textOn(book.color) }}>{book.title}<small>{book.author}</small></span>}
      </button>
    )
  }
  return (
    <button
      className={'spine2 style' + style + (book.cover ? ' has-cover' : '')}
      style={{ width: w, height: h, background: book.color, color: textOn(book.color), animationDelay: Math.min(index, 20) * 35 + 'ms' }}
      aria-label={book.title}
      {...events}
    >
      {book.cover && <img className="spine-img" src={book.cover} alt="" loading="lazy" />}
      <span className="spine-title" style={{ fontSize: Math.max(9, 10.5 * f) }}>{book.title}</span>
      {book.author && <span className="spine-author">{book.author.split(' ').slice(-1)[0]}</span>}
    </button>
  )
}

/* ------ raf süsleri: sıcak, küçük, parlayan ------ */
export const DECOR = [
  // mantar lamba
  <svg key="mush" viewBox="0 0 40 50" width="30" height="38" aria-hidden><ellipse cx="20" cy="18" rx="22" ry="20" fill="#ffd58a" opacity=".22" /><path d="M4 22 C4 8 36 8 36 22 Z" fill="#e5735f" /><circle cx="13" cy="15" r="2.4" fill="#fff4e0" /><circle cx="25" cy="13" r="3" fill="#fff4e0" /><circle cx="30" cy="19" r="1.8" fill="#fff4e0" /><path d="M15 22 H25 L24 46 H16 Z" fill="#f3e2c8" /><ellipse cx="20" cy="47" rx="10" ry="2.5" fill="#6d8b4e" /></svg>,
  // fener
  <svg key="lantern" viewBox="0 0 30 50" width="22" height="38" aria-hidden><circle cx="15" cy="30" r="16" fill="#ffcf7a" opacity=".25" /><path d="M10 6 Q15 0 20 6" stroke="#5b4636" strokeWidth="2" fill="none" /><rect x="7" y="8" width="16" height="5" rx="2" fill="#5b4636" /><path d="M8 13 H22 L21 40 H9 Z" fill="#ffe3a3" opacity=".9" /><path d="M8 13 H22 L21 40 H9 Z M15 13 V40 M8.5 26 H21.5" stroke="#5b4636" strokeWidth="1.6" fill="none" /><ellipse cx="15" cy="30" rx="3" ry="5" fill="#ffb347" /><rect x="6" y="40" width="18" height="5" rx="2" fill="#5b4636" /></svg>,
  // çiçek saksısı
  <svg key="flower" viewBox="0 0 34 50" width="26" height="38" aria-hidden><path d="M17 30 C16 22 17 16 18 10" stroke="#6d8b4e" strokeWidth="2.4" fill="none" /><path d="M17 24 C10 22 8 16 10 14 C14 16 16 20 17 24 Z" fill="#7da35a" /><circle cx="18" cy="9" r="5" fill="#f2a7c3" /><circle cx="18" cy="9" r="2" fill="#ffd58a" /><path d="M7 30 H27 L24 48 H10 Z" fill="#c9805b" /><rect x="6" y="28" width="22" height="5" rx="2" fill="#d89068" /></svg>,
  // mum
  <svg key="candle" viewBox="0 0 24 50" width="18" height="38" aria-hidden><circle cx="12" cy="12" r="12" fill="#ffd58a" opacity=".28" className="flicker" /><ellipse cx="12" cy="11" rx="3.4" ry="6.5" fill="#ffc35c" className="flicker" /><rect x="6" y="19" width="12" height="29" rx="2" fill="#f3e2c8" /></svg>,
  // yatık kitap yığını + kristal
  <svg key="stack" viewBox="0 0 52 40" width="44" height="34" aria-hidden><rect x="2" y="30" width="48" height="9" rx="1.5" fill="#7a3b46" /><rect x="6" y="21" width="40" height="9" rx="1.5" fill="#2f4f5f" /><rect x="4" y="12" width="42" height="9" rx="1.5" fill="#c9a05a" /><path d="M24 12 L28 2 L32 12 Z" fill="#b9a7e8" opacity=".9" /></svg>,
  // küçük bitki
  <svg key="plant" viewBox="0 0 34 50" width="26" height="38" aria-hidden><path d="M17 30 C8 24 6 12 10 6 C14 14 16 22 17 30 C18 18 24 8 30 6 C30 18 24 26 17 30" fill="#6d9b5a" /><path d="M8 30 H26 L23 48 H11 Z" fill="#e8dccf" /></svg>,
]

export function decorFor(seed: number) {
  return DECOR[seed % DECOR.length]
}

export function ShelfRow({ label, books, settings, view, onOpen, onHover, empty, tools, droppable, dragging, onDrop, onDragStart }: {
  label: string; books: Book[]; settings: LibSettings; view: ShelfView; onOpen: (id: string) => void; onHover: HoverFn; empty: string
  tools?: React.ReactNode; droppable?: boolean; dragging?: boolean; onDrop?: () => void; onDragStart?: (id: string) => void
}) {
  const items: React.ReactNode[] = []
  const seed = hashOf(label)
  books.forEach((b, i) => {
    const faceOut = view === 'covers' || (!!b.cover && (hashOf(b.id) % 7 === 3))
    items.push(
      <span key={b.id} className="drag-wrap" draggable={droppable} onDragStart={() => { onHover(b, null); onDragStart?.(b.id) }} onDragEnd={() => onDragStart?.('')}>
        <Spine book={b} index={i} size={settings.size} faceOut={faceOut} onClick={() => onOpen(b.id)} onHover={onHover} />
      </span>,
    )
    if (settings.decor && (i + 1) % 5 === 0 && i !== books.length - 1) items.push(<span key={'d' + i} className="decor">{decorFor(seed + i)}</span>)
  })
  if (settings.decor && books.length > 0) items.push(<span key="dlast" className="decor">{decorFor(seed + 3)}</span>)
  return (
    <div className={'shelf-row' + (dragging && droppable ? ' can-drop' : '')}
      onDragOver={droppable ? (e) => e.preventDefault() : undefined}
      onDrop={droppable ? (e) => { e.preventDefault(); onDrop?.() } : undefined}>
      <div className="shelf-label">
        <span className="sl-name">{label}</span>
        <span className="sl-count">· {books.length}</span>
        <span className="sl-tools">{tools}</span>
      </div>
      <div className={'shelf-books' + (view === 'covers' ? ' covers' : '')}>
        {books.length === 0 ? <p className="shelf-empty">{dragging ? 'buraya bırak' : empty}</p> : items}
      </div>
      <div className="plank" />
    </div>
  )
}
