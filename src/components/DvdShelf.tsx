import { useState } from 'react'
import { formatDate, useStored } from '../storage'
import type { HoverInfo } from './HoverCard'
import type { Screen } from './Films'
import { THEMES, type ShelfTheme } from './library/types'
import type { ShelfView } from './library/Shelf'

type GroupBy = 'shelf' | 'type' | 'rating' | 'genre'

type Props = {
  items: Screen[]
  allItems: Screen[]
  shelves: string[]
  playingId?: string
  onPlay: (id: string) => void
  onHover: (h: HoverInfo | null) => void
  onMove: (id: string, shelf: string) => void
  onAddShelf: (name: string) => void
  onRenameShelf: (from: string, to: string) => void
  onDeleteShelf: (name: string) => void
  onAdd: () => void
}

const CASE = ['#14181f', '#1d2a4a', '#3a1720', '#152a22', '#2a1d3d', '#1f1a1c']
const FILM_DECOR = [
  // patlamış mısır
  <svg key="pop" viewBox="0 0 40 52" width="30" height="40" aria-hidden><circle cx="20" cy="14" r="7" fill="#fff6dc" /><circle cx="11" cy="16" r="6" fill="#ffeab8" /><circle cx="29" cy="16" r="6" fill="#fff6dc" /><circle cx="15" cy="9" r="5" fill="#fff1c9" /><circle cx="26" cy="9" r="5" fill="#ffeab8" /><path d="M6 18 H34 L30 50 H10 Z" fill="#f4efe6" /><path d="M10 18 L13 50 M18 18 L19 50 M26 18 L25 50 M33 18 L29 50" stroke="#d9534f" strokeWidth="3.4" /></svg>,
  // film makarası
  <svg key="reel" viewBox="0 0 44 50" width="32" height="38" aria-hidden><circle cx="22" cy="24" r="18" fill="#3a3336" /><circle cx="22" cy="24" r="4" fill="#8a7f84" />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={22 + 10 * Math.cos((a * Math.PI) / 180)} cy={24 + 10 * Math.sin((a * Math.PI) / 180)} r="4" fill="#1e1a1c" />)}<path d="M36 34 Q44 44 40 50" stroke="#3a3336" strokeWidth="4" fill="none" /></svg>,
  // klaket
  <svg key="clap" viewBox="0 0 46 40" width="34" height="30" aria-hidden><rect x="3" y="14" width="40" height="24" rx="3" fill="#2a2427" /><path d="M3 8 L41 2 L43 10 L5 16 Z" fill="#f3efe9" /><path d="M10 7 L14 14 M20 5.5 L24 12.5 M30 4 L34 11" stroke="#2a2427" strokeWidth="4" /><path d="M9 24 H37 M9 30 H28" stroke="#f3efe9" strokeWidth="2" opacity=".6" /></svg>,
  // mantar lamba (kitaplıkla aynı sıcaklık)
  <svg key="mush" viewBox="0 0 40 50" width="30" height="38" aria-hidden><ellipse cx="20" cy="18" rx="22" ry="20" fill="#ffd58a" opacity=".22" /><path d="M4 22 C4 8 36 8 36 22 Z" fill="#e5735f" /><circle cx="13" cy="15" r="2.4" fill="#fff4e0" /><circle cx="25" cy="13" r="3" fill="#fff4e0" /><path d="M15 22 H25 L24 46 H16 Z" fill="#f3e2c8" /><ellipse cx="20" cy="47" rx="10" ry="2.5" fill="#6d8b4e" /></svg>,
]
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0)

export default function DvdShelf({ items, allItems, shelves, playingId, onPlay, onHover, onMove, onAddShelf, onRenameShelf, onDeleteShelf, onAdd }: Props) {
  const [groupBy, setGroupBy] = useStored<GroupBy>('filmGroupBy', 'shelf')
  const [theme, setTheme] = useStored<ShelfTheme>('filmShelfTheme', 'pastel')
  const [view, setView] = useStored<ShelfView>('dvdView', 'spines')
  const [newShelf, setNewShelf] = useState('')
  const [error, setError] = useState('')
  const [dragId, setDragId] = useState<string | null>(null)
  const [dropOn, setDropOn] = useState<string | null>(null)

  const no = (f: Screen) => String(allItems.findIndex((x) => x.id === f.id) + 1).padStart(2, '0')

  function addShelf(e: React.FormEvent) {
    e.preventDefault()
    const n = newShelf.trim()
    if (!n) return setError('Raf adı boş olamaz.')
    if (n.length > 30) return setError('Raf adı en fazla 30 karakter olabilir.')
    if (shelves.some((x) => x.toLocaleLowerCase('tr') === n.toLocaleLowerCase('tr'))) return setError('Bu isimde bir raf zaten var.')
    onAddShelf(n)
    setNewShelf('')
    setError('')
    setGroupBy('shelf')
  }

  function rename(name: string) {
    const to = prompt('Rafın yeni adı:', name)?.trim()
    if (!to || to === name) return
    if (shelves.includes(to)) return alert('Bu isimde bir raf zaten var.')
    onRenameShelf(name, to.slice(0, 30))
  }

  type Row = { key: string; label: string; items: Screen[]; custom?: boolean; droppable?: boolean }
  const rows: Row[] = (() => {
    if (groupBy === 'shelf') {
      const r: Row[] = shelves.map((s) => ({ key: s, label: s, items: items.filter((x) => x.shelf === s), custom: true, droppable: true }))
      const loose = items.filter((x) => !x.shelf || !shelves.includes(x.shelf))
      if (loose.length || !shelves.length) r.push({ key: '', label: shelves.length ? 'Rafsız' : 'Tüm DVD\'ler', items: loose, droppable: true })
      return r
    }
    const keyOf = (f: Screen) => (groupBy === 'type' ? (f.type === 'dizi' ? 'Diziler' : 'Filmler') : groupBy === 'rating' ? (f.rating ? '★'.repeat(f.rating) : 'Puansız') : f.genre || 'Türü yok')
    const keys = [...new Set(items.map(keyOf))].sort((a, b) => (groupBy === 'rating' ? b.localeCompare(a) : a.localeCompare(b, 'tr')))
    return keys.map((k) => ({ key: k, label: k, items: items.filter((x) => keyOf(x) === k) }))
  })()

  const t = THEMES.find((x) => x.key === theme) ?? THEMES[0]

  const info = (f: Screen, el: HTMLElement): HoverInfo => ({
    rect: el.getBoundingClientRect(),
    title: f.title,
    no: no(f),
    sub: [f.type === 'dizi' ? 'Dizi' : 'Film', f.year, f.genre, f.shelf].filter(Boolean).join(' · '),
    rating: f.rating,
    cover: f.cover,
    color: '#241a1f',
    note: f.note || undefined,
    badge: 'eklendi ' + formatDate(f.addedOn),
  })

  return (
    <section className="shelves-panel dvd-panel">
      <div className="shelves-toolbar">
        <div>
          <h3>DVD rafım<span className="ast">*</span></h3>
          <span className="mono-label light">{allItems.length} DVD · {shelves.length} raf · sürükleyip rafa bırakabilirsin</span>
        </div>
        <div className="toolbar-actions">
          <div className="view-toggle" role="radiogroup" aria-label="Görünüm">
            <button className={view === 'spines' ? 'on' : ''} onClick={() => setView('spines')}>sırtlar</button>
            <button className={view === 'covers' ? 'on' : ''} onClick={() => setView('covers')}>kapaklar</button>
          </div>
          <form onSubmit={addShelf} className="new-shelf">
            <input value={newShelf} onChange={(e) => setNewShelf(e.target.value)} placeholder="Yeni raf (ör. Favorilerim)" maxLength={30} aria-label="Yeni raf adı" />
            <button type="submit" className="outline-light">+ Raf</button>
          </form>
          <select value={groupBy} onChange={(e) => setGroupBy(e.target.value as GroupBy)} aria-label="Grupla">
            <option value="shelf">Raflarıma göre</option>
            <option value="type">Film / dizi</option>
            <option value="rating">Puana göre</option>
            <option value="genre">Türe göre</option>
          </select>
          <select value={theme} onChange={(e) => setTheme(e.target.value as ShelfTheme)} aria-label="Raf teması">
            {THEMES.map((x) => <option key={x.key} value={x.key}>{x.name}</option>)}
          </select>
        </div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="bookcase dvd-case" style={{ '--wall': t.wall, '--plank': t.plank } as React.CSSProperties} data-light={theme === 'oak' || undefined}>
        {allItems.length === 0 ? (
          <div className="bookcase-empty">
            <p>Rafın boş. İzlediğin ilk filmi ya da diziyi ekle, DVD'si buraya dizilsin.</p>
            <button onClick={onAdd}>+ DVD ekle</button>
          </div>
        ) : rows.length === 0 ? (
          <p className="shelf-empty pad">Bu filtrede DVD yok.</p>
        ) : (
          rows.map((r) => (
            <div
              key={r.key}
              className={'shelf-row' + (dropOn === r.key && dragId ? ' drop' : '')}
              onDragOver={r.droppable ? (e) => { e.preventDefault(); setDropOn(r.key) } : undefined}
              onDragLeave={r.droppable ? () => setDropOn(null) : undefined}
              onDrop={r.droppable ? (e) => { e.preventDefault(); if (dragId) onMove(dragId, r.key); setDragId(null); setDropOn(null) } : undefined}
            >
              <div className="shelf-label">
                <span className="sl-name">{r.label}</span>
                <span className="sl-count">· {r.items.length}</span>
                {r.custom && (
                  <span className="sl-tools">
                    <button aria-label={`${r.label} rafının adını değiştir`} onClick={() => rename(r.label)}>✎</button>
                    <button aria-label={`${r.label} rafını sil`} onClick={() => { if (confirm(`"${r.label}" rafı silinsin mi? İçindeki DVD'ler silinmez, rafsız kalır.`)) onDeleteShelf(r.label) }}>✕</button>
                  </span>
                )}
              </div>
              <div className="shelf-books dvd-row">
                {r.items.length === 0 ? (
                  <p className="shelf-empty">{dragId ? 'buraya bırak' : 'Bu raf boş. Bir DVD\'yi sürükleyip bırak.'}</p>
                ) : (
                  r.items.flatMap((f, i) => {
                    const faceOut = view === 'covers' || (!!f.cover && hash(f.id) % 6 === 2)
                    const common = {
                      draggable: true,
                      onDragStart: () => { setDragId(f.id); onHover(null) },
                      onDragEnd: () => { setDragId(null); setDropOn(null) },
                      onClick: () => onPlay(f.id),
                      onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => onHover(info(f, e.currentTarget)),
                      onMouseLeave: () => onHover(null),
                      onFocus: (e: React.FocusEvent<HTMLButtonElement>) => onHover(info(f, e.currentTarget)),
                      onBlur: () => onHover(null),
                      'aria-label': `${no(f)} ${f.title}, ${f.rating} puan`,
                    }
                    const el = faceOut ? (
                      <button key={f.id} className={'dvd-face' + (f.id === playingId ? ' on' : '') + (f.type === 'dizi' ? ' box' : '')} style={{ animationDelay: Math.min(i, 20) * 35 + 'ms' }} {...common}>
                        {f.cover ? <img src={f.cover} alt="" loading="lazy" /> : <span className="faceout-title">{f.title}</span>}
                        <span className="dvd-face-band">{f.type === 'dizi' ? 'SERİ' : 'DVD'}</span>
                      </button>
                    ) : (
                      <button key={f.id} className={'dvd3' + (f.id === playingId ? ' on' : '') + (f.type === 'dizi' ? ' box' : '')} style={{ background: CASE[hash(f.id) % CASE.length], animationDelay: Math.min(i, 20) * 35 + 'ms' }} {...common}>
                        {f.cover && <img src={f.cover} alt="" loading="lazy" />}
                        <span className="dvd3-top">{no(f)}</span>
                        <span className="dvd3-title">{f.title}</span>
                        <span className="dvd3-stars">{'★'.repeat(f.rating)}</span>
                        <span className="dvd3-logo">{f.type === 'dizi' ? 'SERİ' : 'DVD'}</span>
                      </button>
                    )
                    const out = [el]
                    if ((i + 1) % 5 === 0 && i !== r.items.length - 1) out.push(<span key={'d' + i} className="decor">{FILM_DECOR[(hash(r.key) + i) % FILM_DECOR.length]}</span>)
                    if (i === r.items.length - 1) out.push(<span key="dl" className="decor">{FILM_DECOR[(hash(r.key) + 1) % FILM_DECOR.length]}</span>)
                    return out
                  })
                )}
              </div>
              <div className="plank" />
            </div>
          ))
        )}
      </div>
    </section>
  )
}
