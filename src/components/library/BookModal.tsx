import { useEffect, useState } from 'react'
import { searchBooks, type BookHit } from '../../api'
import SearchPicker from '../SearchPicker'
import { formatDate, newId, todayISO } from '../../storage'
import type { Book, Status } from './types'
import { SPINE_COLORS, STATUS_LABEL, progress } from './types'

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <span className="stars" role="radiogroup" aria-label="Puan">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" aria-label={`${n} yıldız`} className={n <= value ? 'on' : ''} onClick={() => onChange(n === value ? 0 : n)}>★</button>
      ))}
    </span>
  )
}

export function Cover({ book, className = '' }: { book: Pick<Book, 'title' | 'color' | 'cover'>; className?: string }) {
  const [broken, setBroken] = useState(false)
  if (book.cover && !broken) return <img className={'cover-img ' + className} src={book.cover} alt={book.title + ' kapağı'} onError={() => setBroken(true)} />
  return <span className={'preview-spine ' + className} style={{ background: book.color }}><span>{book.title}</span></span>
}

function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div className="swatches" role="radiogroup" aria-label="Sırt rengi">
      {SPINE_COLORS.map((c) => (
        <button key={c} type="button" className={'swatch' + (c === value ? ' on' : '')} style={{ background: c }} aria-label={c} onClick={() => onChange(c)} />
      ))}
      <label className="swatch custom" title="Özel renk">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Özel renk" />
        +
      </label>
    </div>
  )
}

function useEsc(onClose: () => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', h)
      document.body.style.overflow = ''
    }
  }, [onClose])
}

/* ---------- Yeni kitap ---------- */

export function AddBookModal({ genres, existing, onAdd, onClose }: { genres: string[]; existing: string[]; onAdd: (b: Book) => void; onClose: () => void }) {
  useEsc(onClose)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [genre, setGenre] = useState('')
  const [pages, setPages] = useState('')
  const [status, setStatus] = useState<Status>('want')
  const [color, setColor] = useState(SPINE_COLORS[Math.floor(Math.random() * SPINE_COLORS.length)])
  const [cover, setCover] = useState<string | undefined>()
  const [error, setError] = useState('')

  function pickHit(h: BookHit) {
    setTitle(h.title.slice(0, 120))
    setAuthor(h.author.slice(0, 80))
    setGenre(h.genre.slice(0, 40))
    setPages(h.pages ? String(h.pages) : '')
    setCover(h.cover)
    setError('')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const t = title.trim()
    if (!t) return setError('Kitap adı boş olamaz.')
    if (existing.includes(t.toLowerCase())) return setError('Bu kitap zaten kitaplığında.')
    const p = pages.trim() ? Number(pages) : null
    if (p !== null && (!Number.isInteger(p) || p < 1 || p > 10000)) return setError('Sayfa sayısı 1 ile 10000 arasında bir tam sayı olmalı.')
    onAdd({
      id: newId(), title: t, author: author.trim(), genre: genre.trim(), pages: p,
      currentPage: status === 'read' && p ? p : 0, status, rating: 0, color, review: '',
      notes: [], quotes: [], addedOn: todayISO(), finishedOn: status === 'read' ? todayISO() : undefined, cover, shelf: '',
    })
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit} aria-label="Kitap ekle">
        <div className="modal-head">
          <h3>Kitap ekle</h3>
          <button type="button" className="ghost" onClick={onClose} aria-label="Kapat">✕</button>
        </div>
        <SearchPicker<BookHit>
          placeholder="🔍 Kitap ara (ör. Kürk Mantolu Madonna)"
          search={searchBooks}
          onPick={pickHit}
          render={(h) => <><strong>{h.title}</strong><small>{[h.author, h.year, h.pages && h.pages + ' s.'].filter(Boolean).join(' · ')}</small></>}
        />
        <p className="or-line"><span>ya da elle gir</span></p>
        <div className="add-preview">
          <div className="add-cover">
            <Cover book={{ title: title || 'Kitap adı', color, cover }} />
            {cover && <button type="button" className="link small-link" onClick={() => setCover(undefined)}>Kapağı kaldır</button>}
          </div>
          <div className="stack-sm">
            <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Kitap adı *" maxLength={120} />
            <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Yazar" maxLength={80} />
            <div className="fields">
              <input value={genre} onChange={(e) => setGenre(e.target.value)} placeholder="Tür (ör. Roman)" list="genre-list" maxLength={40} />
              <input value={pages} onChange={(e) => setPages(e.target.value)} placeholder="Sayfa" inputMode="numeric" className="short" />
            </div>
            <datalist id="genre-list">{genres.map((g) => <option key={g} value={g} />)}</datalist>
          </div>
        </div>
        <div className="segmented" role="radiogroup" aria-label="Durum">
          {(['want', 'reading', 'read'] as Status[]).map((s) => (
            <button key={s} type="button" className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>{STATUS_LABEL[s]}</button>
          ))}
        </div>
        <div>
          <p className="mono-label">sırt rengi</p>
          <ColorPicker value={color} onChange={setColor} />
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="buttons"><button type="submit">Rafa koy</button></div>
      </form>
    </div>
  )
}

/* ---------- Kitap sayfası ---------- */

type Props = {
  book: Book
  genres: string[]
  shelves: string[]
  onChange: (patch: Partial<Book>) => void
  onPageUpdate: (page: number) => void
  onMove: (dir: -1 | 1) => void
  onDelete: () => void
  onClose: () => void
}

export function BookPage({ book, genres, shelves, onChange, onPageUpdate, onMove, onDelete, onClose }: Props) {
  useEsc(onClose)
  const [noteText, setNoteText] = useState('')
  const [notePage, setNotePage] = useState('')
  const [quoteText, setQuoteText] = useState('')
  const [quotePage, setQuotePage] = useState('')
  const [pageInput, setPageInput] = useState(String(book.currentPage || ''))
  const [error, setError] = useState('')
  const [editInfo, setEditInfo] = useState(false)
  const [findCover, setFindCover] = useState(false)

  const optPage = (s: string) => {
    if (!s.trim()) return undefined
    const n = Number(s)
    return Number.isInteger(n) && n > 0 ? n : NaN
  }

  function addNote(e: React.FormEvent) {
    e.preventDefault()
    const t = noteText.trim()
    const p = optPage(notePage)
    if (!t) return setError('Not boş olamaz.')
    if (Number.isNaN(p)) return setError('Sayfa numarası pozitif bir tam sayı olmalı.')
    onChange({ notes: [{ id: newId(), date: todayISO(), text: t, page: p }, ...book.notes] })
    setNoteText(''); setNotePage(''); setError('')
  }

  function addQuote(e: React.FormEvent) {
    e.preventDefault()
    const t = quoteText.trim()
    const p = optPage(quotePage)
    if (!t) return setError('Alıntı boş olamaz.')
    if (Number.isNaN(p)) return setError('Sayfa numarası pozitif bir tam sayı olmalı.')
    onChange({ quotes: [{ id: newId(), text: t, page: p }, ...book.quotes] })
    setQuoteText(''); setQuotePage(''); setError('')
  }

  function savePage() {
    const n = Number(pageInput)
    if (!Number.isInteger(n) || n < 0) return setError('Geçerli bir sayfa numarası gir.')
    if (book.pages && n > book.pages) return setError(`Bu kitap ${book.pages} sayfa.`)
    setError('')
    onPageUpdate(n)
  }

  function setStatus(s: Status) {
    const patch: Partial<Book> = { status: s }
    if (s === 'read') { patch.finishedOn = book.finishedOn ?? todayISO(); if (book.pages) patch.currentPage = book.pages }
    if (s !== 'read') patch.finishedOn = undefined
    onChange(patch)
  }

  const pct = progress(book)

  return (
    <div className="overlay" onClick={onClose}>
      <article className="modal book-page" onClick={(e) => e.stopPropagation()} aria-label={book.title}>
        <div className="modal-head">
          <span className="mono-label">{STATUS_LABEL[book.status].toLowerCase()}</span>
          <button className="ghost" onClick={onClose} aria-label="Kapat">✕</button>
        </div>

        <header className="bp-head">
          <div className="add-cover">
            <Cover book={book} className="big" />
            <button className="link small-link" onClick={() => setFindCover(!findCover)}>{book.cover ? 'Kapağı değiştir' : 'Kapak bul'}</button>
          </div>
          <div className="bp-info">
            {editInfo ? (
              <div className="stack-sm">
                <input value={book.title} onChange={(e) => onChange({ title: e.target.value.slice(0, 120) || book.title })} aria-label="Kitap adı" />
                <input value={book.author} onChange={(e) => onChange({ author: e.target.value.slice(0, 80) })} placeholder="Yazar" />
                <div className="fields">
                  <input value={book.genre} onChange={(e) => onChange({ genre: e.target.value.slice(0, 40) })} placeholder="Tür" list="genre-list2" />
                  <input value={book.pages ?? ''} inputMode="numeric" className="short" placeholder="Sayfa" onChange={(e) => {
                    const n = Number(e.target.value)
                    onChange({ pages: e.target.value === '' ? null : Number.isInteger(n) && n > 0 && n <= 10000 ? n : book.pages })
                  }} />
                </div>
                <datalist id="genre-list2">{genres.map((g) => <option key={g} value={g} />)}</datalist>
                <button className="small secondary" onClick={() => setEditInfo(false)}>Tamam</button>
              </div>
            ) : (
              <>
                <h2>{book.title}</h2>
                <p className="muted">{[book.author, book.genre, book.pages && `${book.pages} sayfa`].filter(Boolean).join(' · ') || 'Bilgi eklenmemiş'}</p>
                <StarInput value={book.rating} onChange={(v) => onChange({ rating: v })} />
                <button className="link small-link" onClick={() => setEditInfo(true)}>Bilgileri düzenle</button>
              </>
            )}
          </div>
        </header>

        {findCover && (
          <section className="bp-section">
            <p className="mono-label">kapak seç</p>
            <SearchPicker<BookHit>
              placeholder="Kitap ara"
              initial={book.title + (book.author ? ' ' + book.author : '')}
              search={searchBooks}
              onPick={(h) => { if (h.cover) onChange({ cover: h.cover }); setFindCover(false) }}
              render={(h) => <><strong>{h.title}</strong><small>{h.cover ? h.author : 'kapak yok'}</small></>}
            />
            {book.cover && <button className="link small-link" onClick={() => { onChange({ cover: undefined }); setFindCover(false) }}>Kapağı kaldır, renkli sırt kullan</button>}
          </section>
        )}

        <div className="segmented" role="radiogroup" aria-label="Durum">
          {(['want', 'reading', 'read'] as Status[]).map((s) => (
            <button key={s} className={book.status === s ? 'on' : ''} onClick={() => setStatus(s)}>{STATUS_LABEL[s]}</button>
          ))}
        </div>

        {shelves.length > 0 && (
          <label className="shelf-select">
            <span className="mono-label">rafı</span>
            <select value={book.shelf} onChange={(e) => onChange({ shelf: e.target.value })}>
              <option value="">Rafsız</option>
              {shelves.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
          </label>
        )}

        {book.status === 'reading' && (
          <section className="bp-section">
            <p className="mono-label">ilerleme · %{pct}</p>
            <div className="bar"><span style={{ width: pct + '%' }} /></div>
            <div className="inline-form">
              <input value={pageInput} onChange={(e) => setPageInput(e.target.value)} inputMode="numeric" placeholder="Kaldığın sayfa" aria-label="Kaldığın sayfa" />
              <button onClick={savePage}>Sayfayı kaydet</button>
            </div>
            {!book.pages && <p className="hint">Yüzde görmek için “Bilgileri düzenle”den sayfa sayısını ekle.</p>}
          </section>
        )}

        {error && <p className="error" role="alert">{error}</p>}

        <section className="bp-section">
          <p className="mono-label">yorumum</p>
          <textarea rows={3} maxLength={3000} value={book.review} onChange={(e) => onChange({ review: e.target.value })} placeholder={book.status === 'want' ? 'Neden okumak istiyorsun?' : 'Bu kitap hakkında ne düşünüyorsun?'} />
        </section>

        <section className="bp-section">
          <p className="mono-label">sayfa notları · {book.notes.length}</p>
          <form className="note-form" onSubmit={addNote}>
            <input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Bir not düş..." maxLength={500} />
            <input value={notePage} onChange={(e) => setNotePage(e.target.value)} placeholder="s." inputMode="numeric" className="page-in" aria-label="Sayfa" />
            <button type="submit">Ekle</button>
          </form>
          {book.notes.length === 0 ? <p className="empty">Henüz not yok.</p> : (
            <ul className="note-list">
              {book.notes.map((n) => (
                <li key={n.id}>
                  <span className="mono">{n.page ? `s.${n.page}` : '—'}</span>
                  <p>{n.text}<small> · {formatDate(n.date)}</small></p>
                  <button className="ghost" aria-label="Notu sil" onClick={() => onChange({ notes: book.notes.filter((x) => x.id !== n.id) })}>✕</button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bp-section">
          <p className="mono-label">alıntılar · {book.quotes.length}</p>
          <form className="note-form" onSubmit={addQuote}>
            <input value={quoteText} onChange={(e) => setQuoteText(e.target.value)} placeholder="Altını çizdiğin cümle..." maxLength={600} />
            <input value={quotePage} onChange={(e) => setQuotePage(e.target.value)} placeholder="s." inputMode="numeric" className="page-in" aria-label="Sayfa" />
            <button type="submit">Ekle</button>
          </form>
          {book.quotes.map((q) => (
            <blockquote key={q.id} className="quote">
              “{q.text}”{q.page && <small> · s.{q.page}</small>}
              <button className="ghost" aria-label="Alıntıyı sil" onClick={() => onChange({ quotes: book.quotes.filter((x) => x.id !== q.id) })}>✕</button>
            </blockquote>
          ))}
        </section>

        <section className="bp-section">
          <p className="mono-label">sırt rengi</p>
          <ColorPicker value={book.color} onChange={(c) => onChange({ color: c })} />
        </section>

        <div className="bp-foot">
          <div className="buttons">
            <button className="secondary small" onClick={() => onMove(-1)}>← Rafta sola</button>
            <button className="secondary small" onClick={() => onMove(1)}>Rafta sağa →</button>
          </div>
          <button className="danger small" onClick={() => { if (confirm(`"${book.title}" silinsin mi? Notları ve alıntıları da silinir.`)) onDelete() }}>Kitabı sil</button>
        </div>
      </article>
    </div>
  )
}
