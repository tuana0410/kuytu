import { useEffect, useState } from 'react'
import Library from './components/library/Library'
import Films from './components/Films'
import Academic from './components/Academic'
import Letters from './components/Letters'
import AnonMessage from './components/AnonMessage'
import YearPixels from './components/YearPixels'
import Mascot from './components/Mascot'
import { IconBack, IconBooks, IconChat, IconMail, IconNotebook, IconRoom, IconTv } from './components/Icons'
import { daysUntil, todayISO } from './storage'

export type Page = 'room' | 'books' | 'films' | 'academic' | 'letters' | 'note'

const HASH: Record<Page, string> = { room: '', books: 'kitaplik', films: 'filmler', academic: 'akademik', letters: 'mektuplar', note: 'not' }
const TITLE: Record<Page, string> = { room: 'Ana sayfa', note: 'Anonim not', books: 'Kitaplık', films: 'İzlence', academic: 'Akademik ajanda', letters: 'Mektuplar' }
const NAV: { page: Page; label: string; icon: React.ReactNode }[] = [
  { page: 'room', label: 'Ana', icon: <IconRoom /> },
  { page: 'books', label: 'Kitaplık', icon: <IconBooks /> },
  { page: 'films', label: 'İzlence', icon: <IconTv /> },
  { page: 'academic', label: 'Ajanda', icon: <IconNotebook /> },
  { page: 'letters', label: 'Mektup', icon: <IconMail /> },
  { page: 'note', label: 'Not', icon: <IconChat /> },
]

function pageFromHash(): Page {
  const h = location.hash.slice(1)
  return ((Object.keys(HASH) as Page[]).find((p) => HASH[p] === h && h) ?? 'room') as Page
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem('rafta:' + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash)
  const [pickedDate, setPickedDate] = useState<string | undefined>()

  useEffect(() => {
    const onHash = () => setPage(pageFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.title = page === 'room' ? 'Rafta · Odan' : `${TITLE[page]} · Rafta`
    window.scrollTo({ top: 0 })
  }, [page])

  const go = (p: Page) => {
    if (p === page) return window.scrollTo({ top: 0, behavior: 'smooth' })
    location.hash = HASH[p]
    setPage(p)
  }

  const letters = read<{ openOn: string; read: boolean }[]>('letters', [])
  const unread = letters.filter((l) => !l.read && daysUntil(l.openOn) <= 0).length
  const films = read<{ cover?: string; addedOn?: string }[]>('films', [])
  const bookCount = read<unknown[]>('books', []).length
  const readLog = read<Record<string, number>>('readLog', {})
  const streakDays = (() => {
    const d = new Date()
    const iso = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
    if (!readLog[iso(d)]) d.setDate(d.getDate() - 1)
    let n = 0
    while (readLog[iso(d)] > 0) { n++; d.setDate(d.getDate() - 1) }
    return n
  })()

  return (
    <div className="bl-stage">
     <div className="bl-app">
      <header className="bl-header">
        {page === 'room' ? (
          <div className="bl-hello">
            <Mascot pose="wave" size={50} className="head-mascot" />
            <div>
              <h1>Merhaba!</h1>
              <p>{new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </div>
          </div>
        ) : (
          <div className="bl-hello">
            <button className="round-btn" onClick={() => go('room')} aria-label="Ana sayfaya dön"><IconBack /></button>
            <h1>{TITLE[page]}</h1>
          </div>
        )}
        <div className="bl-badges">
          <span className="bl-badge" title="Okuma serin">🔥 {streakDays}</span>
          <span className="bl-badge" title="Kitap sayın">📚 {bookCount}</span>
        </div>
      </header>

      <div className="ink-page tab-pop" key={page}>
        {page === 'room' && (
          <div className="home">
            <YearPixels
              todos={read<{ date: string; done: boolean }[]>('todos', [])}
              onPickDay={(d) => { setPickedDate(d); go('academic') }}
            />
            <div className="home-links">
              <button className="home-link" onClick={() => go('books')}><IconBooks /><b>Kitaplık</b><small>{bookCount} kitap</small></button>
              <button className="home-link" onClick={() => go('films')}><IconTv /><b>İzlence</b><small>{films.length} film/dizi</small></button>
              <button className="home-link" onClick={() => go('academic')}><IconNotebook /><b>Ajanda</b><small>{read<{ date: string; done: boolean }[]>('todos', []).filter((t) => t.date === todayISO() && !t.done).length} görev bugün</small></button>
              <button className="home-link" onClick={() => go('letters')}><IconMail /><b>Mektuplar</b><small>{unread ? `${unread} açılmayı bekliyor` : 'gelecekteki sana'}</small></button>
            </div>
          </div>
        )}
        {page === 'note' && (
          <section className="anon-wrap">
            <p className="muted">Uygulama hakkında öneri, hata ya da sadece bir merhaba. Adın ve e-postan istenmez.</p>
            <AnonMessage />
          </section>
        )}
        {page === 'books' && <Library />}
        {page === 'films' && <Films />}
        {page === 'academic' && <Academic initialDate={pickedDate} />}
        {page === 'letters' && <Letters />}
      </div>

      <nav className="bl-nav" aria-label="Menü">
        {NAV.map((n) => (
          <button key={n.page} className={page === n.page ? 'is-on' : ''} onClick={() => go(n.page)} aria-current={page === n.page ? 'page' : undefined}>
            <span className="nav-icon">{n.icon}{n.page === 'letters' && unread > 0 && <i className="nav-dot" />}</span>
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
     </div>
    </div>
  )
}
