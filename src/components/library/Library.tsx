import { useEffect, useMemo, useState } from 'react'
import { todayISO, useStored } from '../../storage'
import { AddBookModal, BookPage, Cover } from './BookModal'
import HoverCard, { type HoverInfo } from '../HoverCard'
import { ShelfRow, type ShelfView } from './Shelf'
import type { Book, GroupBy, LibSettings, ReadLog } from './types'
import { ACCENTS, DEFAULT_SETTINGS, STATUS_LABEL, THEMES, applyAccent, normalize, progress, streak } from './types'

const MONTHS = ['O', 'Ş', 'M', 'N', 'M', 'H', 'T', 'A', 'E', 'E', 'K', 'A']

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return 'İyi geceler'
  if (h < 12) return 'Günaydın'
  if (h < 18) return 'İyi günler'
  return 'İyi akşamlar'
}

export default function Library() {
  const [raw, setRaw] = useStored<unknown[]>('books', [])
  const [log, setLog] = useStored<ReadLog>('readLog', {})
  const [storedSettings, setSettings] = useStored<LibSettings>('libSettings', DEFAULT_SETTINGS)
  const settings = { ...DEFAULT_SETTINGS, ...storedSettings }
  if (!ACCENTS.some((a) => a.value === settings.accent)) settings.accent = DEFAULT_SETTINGS.accent

  const books = useMemo(() => (Array.isArray(raw) ? raw.map(normalize) : []), [raw])
  const setBooks = (next: Book[]) => setRaw(next)

  const [openId, setOpenId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [customize, setCustomize] = useState(false)
  const [query, setQuery] = useState('')
  const [currentIdx, setCurrentIdx] = useState(0)
  const [pickSeed, setPickSeed] = useState(0)
  const [hover, setHover] = useState<HoverInfo | null>(null)
  const [shelves, setShelves] = useStored<string[]>('bookShelves', [])
  const [view, setView] = useStored<ShelfView>('bookView', 'spines')
  const [dragId, setDragId] = useState<string | null>(null)
  const [newShelf, setNewShelf] = useState('')
  const [shelfError, setShelfError] = useState('')
  const onHover = (b: Book, r: DOMRect | null) =>
    setHover(r ? { rect: r, title: b.title, sub: [b.author, b.pages && b.pages + ' sayfa'].filter(Boolean).join(' · '), rating: b.rating, cover: b.cover, color: b.color, badge: b.status === 'reading' ? `okunuyor · %${progress(b)}` : b.status === 'want' ? 'sırada' : 'okundu' } : null)

  useEffect(() => applyAccent(settings.accent), [settings.accent])

  const update = (id: string, patch: Partial<Book>) => setBooks(books.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  const set = (patch: Partial<LibSettings>) => setSettings({ ...settings, ...patch })

  function updatePage(id: string, page: number) {
    const b = books.find((x) => x.id === id)
    if (!b) return
    const diff = page - b.currentPage
    if (diff > 0) setLog({ ...log, [todayISO()]: (log[todayISO()] ?? 0) + diff })
    const patch: Partial<Book> = { currentPage: page }
    if (b.pages && page >= b.pages) { patch.status = 'read'; patch.finishedOn = todayISO() }
    update(id, patch)
  }

  function moveBook(id: string, dir: -1 | 1) {
    const i = books.findIndex((b) => b.id === id)
    const b = books[i]
    // aynı raftaki bir sonraki/önceki kitapla yer değiştir
    let j = i + dir
    while (j >= 0 && j < books.length && books[j].status !== b.status) j += dir
    if (j < 0 || j >= books.length) return
    const copy = [...books]
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
    setBooks(copy)
  }

  const genres = [...new Set(books.map((b) => b.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'))
  const reading = books.filter((b) => b.status === 'reading')
  const want = books.filter((b) => b.status === 'want')
  const year = new Date().getFullYear()
  const readThisYear = books.filter((b) => b.status === 'read' && b.finishedOn?.startsWith(String(year)))
  const perMonth = MONTHS.map((_, m) => readThisYear.filter((b) => Number(b.finishedOn!.slice(5, 7)) === m + 1).length)
  const maxMonth = Math.max(1, ...perMonth)
  const rated = books.filter((b) => b.rating > 0)
  const avg = rated.length ? (rated.reduce((s, b) => s + b.rating, 0) / rated.length).toFixed(1) : '–'
  const pagesRead = books.reduce((s, b) => s + (b.status === 'read' ? b.pages ?? 0 : b.status === 'reading' ? b.currentPage : 0), 0)
  const days = streak(log)
  const todayPages = log[todayISO()] ?? 0
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (13 - i))
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return log[k] ?? 0
  })
  const maxDay = Math.max(1, ...last14)
  const avgDay = Math.round(last14.reduce((a, b) => a + b, 0) / 14)

  const bestStreak = (() => {
    const keys = Object.keys(log).filter((k) => log[k] > 0).sort()
    let best = 0, run = 0, prev = 0
    for (const k of keys) {
      const t = new Date(k).getTime()
      run = prev && t - prev === 86400000 ? run + 1 : 1
      best = Math.max(best, run)
      prev = t
    }
    return best
  })()

  function addShelf(e: React.FormEvent) {
    e.preventDefault()
    const n = newShelf.trim()
    if (!n) return setShelfError('Raf adı boş olamaz.')
    if (n.length > 30) return setShelfError('Raf adı en fazla 30 karakter olabilir.')
    if (shelves.some((x) => x.toLocaleLowerCase('tr') === n.toLocaleLowerCase('tr'))) return setShelfError('Bu isimde bir raf zaten var.')
    setShelves([...shelves, n]); setNewShelf(''); setShelfError(''); set({ groupBy: 'shelf' })
  }
  function renameShelf(name: string) {
    const to = prompt('Rafın yeni adı:', name)?.trim().slice(0, 30)
    if (!to || to === name || shelves.includes(to)) return
    setShelves(shelves.map((x) => (x === name ? to : x)))
    setBooks(books.map((b) => (b.shelf === name ? { ...b, shelf: to } : b)))
  }
  function deleteShelf(name: string) {
    if (!confirm(`"${name}" rafı silinsin mi? Kitaplar silinmez, rafsız kalır.`)) return
    setShelves(shelves.filter((x) => x !== name))
    setBooks(books.map((b) => (b.shelf === name ? { ...b, shelf: '' } : b)))
  }

  const current = reading[Math.min(currentIdx, reading.length - 1)]
  const pick = want.length ? want[pickSeed % want.length] : undefined
  const open = books.find((b) => b.id === openId)

  // Raf grupları
  const q = query.trim().toLocaleLowerCase('tr')
  const visible = q ? books.filter((b) => (b.title + ' ' + b.author + ' ' + b.genre).toLocaleLowerCase('tr').includes(q)) : books
  const groups: { label: string; books: Book[]; empty: string; custom?: boolean }[] = (() => {
    const by = settings.groupBy
    if (by === 'shelf') {
      const r = shelves.map((sh) => ({ label: sh, books: visible.filter((b) => b.shelf === sh), empty: 'Bu raf boş. Bir kitabı sürükleyip bırak.', custom: true }))
      const loose = visible.filter((b) => !b.shelf || !shelves.includes(b.shelf))
      if (loose.length || !shelves.length) r.push({ label: shelves.length ? 'Rafsız' : 'Tüm kitaplarım', books: loose, empty: 'Kitaplığın boş.', custom: false })
      return r
    }
    if (by === 'status')
      return (['reading', 'want', 'read'] as const).map((s) => ({
        label: STATUS_LABEL[s], books: visible.filter((b) => b.status === s),
        empty: s === 'reading' ? 'Şu an okuduğun kitap yok.' : s === 'want' ? 'Okuma listen boş.' : 'Bitirdiğin kitaplar burada dizilecek.',
      }))
    const keyOf = (b: Book) => by === 'genre' ? b.genre || 'Türü yok' : by === 'author' ? b.author || 'Yazarı yok' : b.rating ? '★'.repeat(b.rating) : 'Puansız'
    const keys = [...new Set(visible.map(keyOf))].sort((a, b) => (by === 'rating' ? b.localeCompare(a) : a.localeCompare(b, 'tr')))
    return keys.map((k) => ({ label: k, books: visible.filter((b) => keyOf(b) === k), empty: '' }))
  })()

  const theme = THEMES.find((t) => t.key === settings.shelfTheme) ?? THEMES[0]
  const dateText = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="library">
      <div className="lib-top">
        <div>
          <p className="mono-label">{dateText}</p>
          <h2 className="hello">{greeting()}, okur<span className="ast">*</span></h2>
        </div>
        <button className="add-round" onClick={() => setAdding(true)} aria-label="Kitap ekle">+ <span>Kitap ekle</span></button>
      </div>

      <div className="lib-grid">
        {/* Şu an okuyorum */}
        <section className="dark-card now">
          <div className="now-head">
            <span className="mono-label light">şu an okuyorum</span>
            <span className="streak-badge" title={`En uzun serin: ${bestStreak} gün`}>🔥 {days} gün</span>
            {reading.length > 1 && (
              <div className="pills">
                {reading.map((b, i) => (
                  <button key={b.id} className={'pill' + (b === current ? ' on' : '')} onClick={() => setCurrentIdx(i)} title={b.title}>
                    <span className="dot" style={{ background: b.color }} />%{progress(b)}
                  </button>
                ))}
              </div>
            )}
          </div>
          {current ? (
            <>
              <div className="now-book">
                <Cover book={current} />
                <div>
                  <h3>{current.title}</h3>
                  <p className="dim">{[current.author, current.pages && `${current.pages} sayfa`].filter(Boolean).join(' · ')}</p>
                  <p className="page-big">s. {current.currentPage}<small> / {current.pages ?? '?'}</small><span className="pct">%{progress(current)}</span></p>
                </div>
              </div>
              <div className="bar"><span style={{ width: progress(current) + '%' }} /></div>
              <div className="mini-stats">
                <div><strong>{todayPages}</strong><small>bugün</small></div>
                <div><strong>{current.pages ? Math.max(0, current.pages - current.currentPage) : '–'}</strong><small>kalan sayfa</small></div>
                <div><strong>{current.notes.length}</strong><small>not</small></div>
                <div><strong>{current.quotes.length}</strong><small>alıntı</small></div>
              </div>
              <div className="buttons">
                <button onClick={() => setOpenId(current.id)}>Sayfayı güncelle</button>
                <button className="outline-light" onClick={() => setOpenId(current.id)}>Not / alıntı ekle</button>
              </div>
            </>
          ) : null}
          {current && (
            <>
              <div className="spark-head"><span className="mono-label light">son 14 gün · sayfa</span><span className="mono-label light">ort. {avgDay} · en çok {Math.max(...last14)}</span></div>
              <div className="spark" aria-label="Son 14 günde okunan sayfalar">
                {last14.map((n, i) => <span key={i} className={n ? '' : 'zero'} style={{ height: n ? 6 + (n / maxDay) * 40 : 3 }} title={`${n} sayfa`} />)}
              </div>
            </>
          )}
          {!current && (
            <div className="now-empty">
              <p>Şu an okuduğun bir kitap yok.</p>
              {pick ? <button onClick={() => update(pick.id, { status: 'reading' })}>“{pick.title}” ile başla</button> : <button onClick={() => setAdding(true)}>İlk kitabını ekle</button>}
            </div>
          )}
        </section>

        {/* Seri takvimi + hedef */}
        <div className="side-col">
          <section className="goal-card">
            <div className="row-between">
              <span className="mono-label">{year} okuma hedefi</span>
              <span className="goal-edit">
                <button aria-label="Hedefi azalt" onClick={() => set({ goal: Math.max(1, settings.goal - 1) })}>−</button>
                <button aria-label="Hedefi artır" onClick={() => set({ goal: Math.min(365, settings.goal + 1) })}>+</button>
              </span>
            </div>
            <p className="goal-num">{readThisYear.length}<small> / {settings.goal} kitap</small></p>
            <div className="bar light"><span style={{ width: Math.min(100, (readThisYear.length / settings.goal) * 100) + '%' }} /></div>
            <p className="goal-msg">{readThisYear.length >= settings.goal ? 'Hedefe ulaştın! 🎉' : `Hedefe ${settings.goal - readThisYear.length} kitap kaldı.`}</p>
            <span className="mono-label">aylara göre</span>
            <div className="month-bars">
              {perMonth.map((n, i) => (
                <div key={i} title={`${n} kitap`}>
                  <span style={{ height: n ? `${18 + (n / maxMonth) * 82}%` : 4, opacity: i === new Date().getMonth() ? 1 : 0.7 }} />
                  <small>{MONTHS[i]}</small>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Raflar */}
      <section className="shelves-panel">
        <div className="shelves-toolbar">
          <div>
            <h3>Raflarım<span className="ast">*</span></h3>
            <span className="mono-label light">{books.length} kitap · {books.filter((b) => b.status === 'read').length} okundu · {shelves.length} raf</span>
          </div>
          <div className="toolbar-actions">
            <div className="view-toggle" role="radiogroup" aria-label="Görünüm">
              <button className={view === 'spines' ? 'on' : ''} onClick={() => setView('spines')}>sırtlar</button>
              <button className={view === 'covers' ? 'on' : ''} onClick={() => setView('covers')}>kapaklar</button>
            </div>
            <form className="new-shelf" onSubmit={addShelf}>
              <input value={newShelf} onChange={(e) => setNewShelf(e.target.value)} placeholder="Yeni raf (ör. Kış okumaları)" maxLength={30} aria-label="Yeni raf adı" />
              <button type="submit" className="outline-light">+ Raf</button>
            </form>
            <input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Kitap bul" aria-label="Kitap bul" />
            <select value={settings.groupBy} onChange={(e) => set({ groupBy: e.target.value as GroupBy })} aria-label="Rafları grupla">
              <option value="shelf">Raflarıma göre</option>
              <option value="status">Duruma göre</option>
              <option value="genre">Türe göre</option>
              <option value="rating">Puana göre</option>
              <option value="author">Yazara göre</option>
            </select>
            <button className={'outline-light' + (customize ? ' on' : '')} onClick={() => setCustomize(!customize)} aria-expanded={customize}>🎨 Özelleştir</button>
          </div>
        </div>

        {shelfError && <p className="error" role="alert">{shelfError}</p>}
        {customize && (
          <div className="customize">
            <div>
              <span className="mono-label light">raf teması</span>
              <div className="theme-opts">
                {THEMES.map((t) => (
                  <button key={t.key} className={'theme-opt' + (settings.shelfTheme === t.key ? ' on' : '')} onClick={() => set({ shelfTheme: t.key })}>
                    <span style={{ background: t.wall, borderBottom: `5px solid ${t.plank}` }} />{t.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="mono-label light">vurgu rengi</span>
              <div className="swatches">
                {ACCENTS.map((a) => (
                  <button key={a.value} className={'swatch' + (settings.accent === a.value ? ' on' : '')} style={{ background: a.value }} aria-label={a.name} title={a.name} onClick={() => set({ accent: a.value })} />
                ))}
              </div>
            </div>
            <div>
              <span className="mono-label light">kitap boyu</span>
              <div className="segmented dark">
                {(['S', 'M', 'L'] as const).map((s) => <button key={s} className={settings.size === s ? 'on' : ''} onClick={() => set({ size: s })}>{s}</button>)}
              </div>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={settings.decor} onChange={(e) => set({ decor: e.target.checked })} />
              <span>Raf süsleri (bitki, mum, kupa)</span>
            </label>
          </div>
        )}

        <div className="shelves-body">
          <div className="bookcase" style={{ '--wall': theme.wall, '--plank': theme.plank } as React.CSSProperties} data-light={settings.shelfTheme === 'oak' || undefined}>
            {books.length === 0 ? (
              <div className="bookcase-empty">
                <p>Kitaplığın boş. İlk kitabını ekle, rafa dizilsin.</p>
                <button onClick={() => setAdding(true)}>+ Kitap ekle</button>
              </div>
            ) : groups.length === 0 ? (
              <p className="shelf-empty pad">“{query}” ile eşleşen kitap yok.</p>
            ) : (
              groups.map((g) => (
                <ShelfRow
                  key={g.label} label={g.label} books={g.books} settings={settings} view={view}
                  onOpen={(id) => { setHover(null); setOpenId(id) }} onHover={onHover} empty={g.empty}
                  droppable={settings.groupBy === 'shelf'} dragging={!!dragId}
                  onDragStart={setDragId}
                  onDrop={() => { if (dragId) update(dragId, { shelf: g.custom ? g.label : '' }); setDragId(null) }}
                  tools={g.custom ? (<><button aria-label={`${g.label} rafını yeniden adlandır`} onClick={() => renameShelf(g.label)}>✎</button><button aria-label={`${g.label} rafını sil`} onClick={() => deleteShelf(g.label)}>✕</button></>) : undefined}
                />
              ))
            )}
          </div>

          <aside className="pick">
            <span className="mono-label light">bu akşam ne okusam?</span>
            {pick ? (
              <>
                <div className="pick-book">
                  <Cover book={pick} />
                  <div>
                    <strong>{pick.title}</strong>
                    <small>{[pick.author, pick.pages && `${pick.pages} s.`].filter(Boolean).join(' · ')}</small>
                  </div>
                </div>
                <div className="buttons">
                  <button onClick={() => { update(pick.id, { status: 'reading' }); setCurrentIdx(reading.length) }}>Başla</button>
                  {want.length > 1 && <button className="outline-light" onClick={() => setPickSeed(pickSeed + 1 + Math.floor(Math.random() * (want.length - 1)))}>Başka</button>}
                </div>
              </>
            ) : (
              <p className="dim">Sıradakiler rafına kitap ekleyince sana öneri çıkaracağım.</p>
            )}
            <div className="pick-stats">
              <div><strong>{avg}★</strong><small>ort. puan</small></div>
              <div><strong>{pagesRead.toLocaleString('tr-TR')}</strong><small>okunan sayfa</small></div>
              <div><strong>{genres[0] ? mostCommonGenre(books) : '–'}</strong><small>favori tür</small></div>
              <div><strong>{books.reduce((s, b) => s + b.notes.length + b.quotes.length, 0)}</strong><small>not + alıntı</small></div>
            </div>
          </aside>
        </div>
      </section>

      <HoverCard info={hover} />

      {adding && (
        <AddBookModal
          genres={genres}
          existing={books.map((b) => b.title.toLowerCase())}
          onClose={() => setAdding(false)}
          onAdd={(b) => { setBooks([...books, b]); setAdding(false) }}
        />
      )}
      {open && (
        <BookPage
          key={open.id}
          book={open}
          genres={genres}
          shelves={shelves}
          onChange={(p) => update(open.id, p)}
          onPageUpdate={(n) => updatePage(open.id, n)}
          onMove={(d) => moveBook(open.id, d)}
          onDelete={() => { setBooks(books.filter((b) => b.id !== open.id)); setOpenId(null) }}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  )
}

function mostCommonGenre(books: Book[]) {
  const c: Record<string, number> = {}
  books.forEach((b) => b.genre && (c[b.genre] = (c[b.genre] ?? 0) + 1))
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '–'
}
