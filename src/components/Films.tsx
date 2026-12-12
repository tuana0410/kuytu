import { useEffect, useMemo, useState } from 'react'
import { searchMovies, searchShows, type ScreenHit } from '../api'
import { newId, todayISO, useStored } from '../storage'
import HoverCard, { type HoverInfo } from './HoverCard'
import SearchPicker from './SearchPicker'
import VhsRoom from './VhsRoom'
import DvdShelf from './DvdShelf'

export type Screen = { id: string; title: string; year: string; rating: number; note: string; type: 'film' | 'dizi'; genre: string; cover?: string; addedOn: string; shelf: string }


// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalize(r: any): Screen {
  return {
    id: String(r?.id ?? newId()),
    title: String(r?.title ?? 'Adsız'),
    year: String(r?.year ?? ''),
    rating: Number.isFinite(r?.rating) ? r.rating : 0,
    note: String(r?.note ?? ''),
    type: r?.type === 'dizi' ? 'dizi' : 'film',
    genre: String(r?.genre ?? ''),
    cover: typeof r?.cover === 'string' ? r.cover : undefined,
    addedOn: r?.addedOn ?? todayISO(),
    shelf: typeof r?.shelf === 'string' ? r.shelf : '',
  }
}

function Stars({ value, onChange, size = 'md' }: { value: number; onChange?: (v: number) => void; size?: 'sm' | 'md' }) {
  return (
    <span className={'stars ' + size} aria-label={`${value} / 5 puan`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button key={n} type="button" aria-label={`${n} puan`} className={n <= value ? 'on' : ''} onClick={() => onChange(n === value ? 0 : n)}>★</button>
        ) : (
          <span key={n} className={n <= value ? 'on' : ''}>★</span>
        ),
      )}
    </span>
  )
}

function useEsc(onClose: () => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
}

function AddScreenModal({ shelves, onAdd, onClose }: { shelves: string[]; onAdd: (s: Screen) => void; onClose: () => void }) {
  useEsc(onClose)
  const [type, setType] = useState<'film' | 'dizi'>('film')
  const [title, setTitle] = useState('')
  const [year, setYear] = useState('')
  const [genre, setGenre] = useState('')
  const [cover, setCover] = useState<string | undefined>()
  const [rating, setRating] = useState(0)
  const [shelf, setShelf] = useState('')
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const t = title.trim()
    if (!t) return setError((type === 'film' ? 'Film' : 'Dizi') + ' adı boş olamaz.')
    const y = year.trim()
    const max = new Date().getFullYear() + 1
    if (y && (!/^\d{4}$/.test(y) || +y < 1888 || +y > max)) return setError(`Yıl 1888 ile ${max} arasında olmalı.`)
    if (rating === 0) return setError('Bir puan ver (1–5 yıldız).')
    onAdd({ id: newId(), title: t, year: y, genre: genre.trim(), cover, rating, note: '', type, addedOn: todayISO(), shelf })
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <h3>İzlediğimi ekle</h3>
          <button type="button" className="ghost" onClick={onClose} aria-label="Kapat">✕</button>
        </div>
        <div className="segmented">
          <button type="button" className={type === 'film' ? 'on' : ''} onClick={() => setType('film')}>🎬 Film</button>
          <button type="button" className={type === 'dizi' ? 'on' : ''} onClick={() => setType('dizi')}>📺 Dizi</button>
        </div>
        <SearchPicker<ScreenHit>
          key={type}
          placeholder={type === 'film' ? '🔍 Film ara (ör. Interstellar)' : '🔍 Dizi ara (ör. Gibi)'}
          search={type === 'film' ? searchMovies : searchShows}
          onPick={(h) => { setTitle(h.title.slice(0, 120)); setYear(h.year); setGenre(h.genre); setCover(h.cover); setError('') }}
          render={(h) => <><strong>{h.title}</strong><small>{[h.year, h.genre].filter(Boolean).join(' · ')}</small></>}
        />
        <p className="or-line"><span>ya da elle gir</span></p>
        <div className="add-preview">
          <div className="add-cover">
            {cover ? <img className="cover-img" src={cover} alt="" /> : <span className="preview-spine dvd-prev"><span>{title || 'DVD'}</span></span>}
            {cover && <button type="button" className="link small-link" onClick={() => setCover(undefined)}>Posteri kaldır</button>}
          </div>
          <div className="stack-sm">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={type === 'film' ? 'Film adı *' : 'Dizi adı *'} maxLength={120} />
            <div className="fields">
              <input value={year} onChange={(e) => setYear(e.target.value)} placeholder="Yıl" inputMode="numeric" maxLength={4} className="short" />
              <input value={genre} onChange={(e) => setGenre(e.target.value)} placeholder="Tür" maxLength={40} />
            </div>
            <div className="rating-line">Puanın: <Stars value={rating} onChange={setRating} /></div>
            {shelves.length > 0 && (
              <select value={shelf} onChange={(e) => setShelf(e.target.value)} aria-label="Raf">
                <option value="">Raf seç (isteğe bağlı)</option>
                {shelves.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            )}
          </div>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="buttons"><button type="submit">Rafa koy</button></div>
      </form>
    </div>
  )
}

export default function Films() {
  const [raw, setRaw] = useStored<unknown[]>('films', [])
  const items = useMemo(() => (Array.isArray(raw) ? raw.map(normalize) : []), [raw])
  const setItems = (n: Screen[]) => setRaw(n)
  const [shelves, setShelves] = useStored<string[]>('filmShelves', [])
  const [filter, setFilter] = useState<'all' | 'film' | 'dizi'>('all')
  const [sort, setSort] = useState<'recent' | 'rating'>('recent')
  const [playingId, setPlayingId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [hover, setHover] = useState<HoverInfo | null>(null)

  const shown = items.filter((x) => filter === 'all' || x.type === filter)
  const sorted = sort === 'rating' ? [...shown].sort((a, b) => b.rating - a.rating) : shown
  const playing = items.find((x) => x.id === playingId) ?? sorted[0]
  const update = (id: string, p: Partial<Screen>) => setItems(items.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const avg = (list: Screen[]) => (list.length ? (list.reduce((s, f) => s + f.rating, 0) / list.length).toFixed(1) : '–')
  const films = items.filter((x) => x.type === 'film')
  const shows = items.filter((x) => x.type === 'dizi')

  function renameShelf(from: string, to: string) {
    setShelves(shelves.map((x) => (x === from ? to : x)))
    setItems(items.map((x) => (x.shelf === from ? { ...x, shelf: to } : x)))
  }
  function deleteShelf(name: string) {
    setShelves(shelves.filter((x) => x !== name))
    setItems(items.map((x) => (x.shelf === name ? { ...x, shelf: '' } : x)))
  }

  return (
    <div className="stack films-page">
      <div className="lib-top">
        <div>
          <p className="mono-label">{films.length} film · {shows.length} dizi · ort. {avg(items)}★</p>
          <h2 className="hello">Bu akşam ne izliyoruz<span className="ast">?</span></h2>
        </div>
        <button className="add-round" onClick={() => setAdding(true)} aria-label="İzlediğimi ekle">+ <span>İzlediğimi ekle</span></button>
      </div>

      <VhsRoom
        items={sorted}
        playing={playing}
        onSelect={(id) => { setPlayingId(id); setHover(null) }}
        onHover={setHover}
        onRate={(v) => playing && update(playing.id, { rating: v })}
        onAdd={() => setAdding(true)}
      />

      <div className="films-toolbar">
        <div className="segmented">
          {([['all', 'Tümü'], ['film', 'Filmler'], ['dizi', 'Diziler']] as const).map(([k, l]) => (
            <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value as 'recent' | 'rating')} aria-label="Sırala">
          <option value="recent">En yeni</option>
          <option value="rating">En yüksek puan</option>
        </select>
      </div>

      <DvdShelf
        items={sorted}
        allItems={items}
        shelves={shelves}
        playingId={playing?.id}
        onPlay={(id) => { setPlayingId(id); setHover(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
        onHover={setHover}
        onMove={(id, shelf) => update(id, { shelf })}
        onAddShelf={(n) => setShelves([...shelves, n])}
        onRenameShelf={renameShelf}
        onDeleteShelf={deleteShelf}
        onAdd={() => setAdding(true)}
      />

      {playing && (
        <section className="card detail">
          <div className="detail-head">
            <h3>{playing.title}</h3>
            <span className="mono-label">{playing.type} · no {String(items.findIndex((x) => x.id === playing.id) + 1).padStart(2, '0')}</span>
          </div>
          <label>
            Yorumum
            <textarea rows={3} maxLength={2000} value={playing.note} onChange={(e) => update(playing.id, { note: e.target.value })} placeholder="Akılda kalan sahne, replik ya da his..." />
          </label>
          <label>
            Rafı
            <select value={playing.shelf} onChange={(e) => update(playing.id, { shelf: e.target.value })}>
              <option value="">Rafsız</option>
              {shelves.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
          </label>
          <div className="buttons">
            <button className="danger small" onClick={() => { if (confirm(`"${playing.title}" silinsin mi?`)) { setItems(items.filter((x) => x.id !== playing.id)); setPlayingId(null) } }}>Raftan çıkar</button>
          </div>
        </section>
      )}

      <HoverCard info={hover} />
      {adding && <AddScreenModal shelves={shelves} onClose={() => setAdding(false)} onAdd={(s) => { setItems([s, ...items]); setPlayingId(s.id); setAdding(false) }} />}
    </div>
  )
}
