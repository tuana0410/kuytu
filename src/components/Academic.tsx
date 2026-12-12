import { useState } from 'react'
import { daysUntil, formatDate, newId, todayISO, useStored } from '../storage'
import { MonthView, Overview, WeekView } from './Planner'

type Todo = { id: string; date: string; text: string; done: boolean }
type Course = { id: string; name: string; notes: string }
type Exam = { id: string; courseId: string; date: string; time: string; topics: string }

type Sub = 'daily' | 'exams' | 'courses'

export default function Academic({ initialDate }: { initialDate?: string }) {
  const [sub, setSub] = useState<Sub>('daily')
  const [todos, setTodos] = useStored<Todo[]>('todos', [])
  const [date, setDate] = useState(initialDate ?? todayISO())
  const [view, setView] = useStored<'overview' | 'day' | 'week' | 'month'>('plannerView2', 'overview')
  const openDay = (d: string) => { setDate(d); setView('day') }
  return (
    <div className="stack">
      <div className="planner-top">
        <div className="subtabs" role="tablist">
          {([['daily', 'Ajanda'], ['exams', 'Sınav haftası'], ['courses', 'Derslerim']] as const).map(([k, l]) => (
            <button key={k} role="tab" aria-selected={sub === k} className={sub === k ? 'active' : ''} onClick={() => setSub(k)}>{l}</button>
          ))}
        </div>
        {sub === 'daily' && (
          <div className="view-toggle" role="radiogroup" aria-label="Takvim görünümü">
            {([['overview', 'Özet'], ['day', 'Gün'], ['week', 'Hafta'], ['month', 'Ay']] as const).map(([k, l]) => (
              <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)}>{l}</button>
            ))}
          </div>
        )}
      </div>
      {sub === 'daily' && view === 'overview' && <Overview todos={todos} setTodos={setTodos} date={date} setDate={setDate} onOpenDay={openDay} />}
      {sub === 'daily' && view === 'day' && <Daily todos={todos} setTodos={setTodos} date={date} setDate={setDate} />}
      {sub === 'daily' && view === 'week' && <WeekView todos={todos} setTodos={setTodos} date={date} setDate={setDate} onOpenDay={openDay} />}
      {sub === 'daily' && view === 'month' && <MonthView todos={todos} setTodos={setTodos} date={date} setDate={setDate} onOpenDay={openDay} />}
      {sub === 'exams' && <Exams />}
      {sub === 'courses' && <Courses />}
    </div>
  )
}

function Daily({ todos, setTodos, date, setDate }: { todos: Todo[]; setTodos: (t: Todo[]) => void; date: string; setDate: (d: string) => void }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const list = todos.filter((t) => t.date === date)
  const done = list.filter((t) => t.done).length

  function add(e: React.FormEvent) {
    e.preventDefault()
    const t = text.trim()
    if (!t) return setError('Boş görev eklenemez.')
    if (!date) return setError('Bir tarih seç.')
    setTodos([...todos, { id: newId(), date, text: t, done: false }])
    setText('')
    setError('')
  }

  function shiftDay(n: number) {
    const [y, m, d] = (date || todayISO()).split('-').map(Number)
    const nd = new Date(y, m - 1, d + n)
    setDate(`${nd.getFullYear()}-${String(nd.getMonth() + 1).padStart(2, '0')}-${String(nd.getDate()).padStart(2, '0')}`)
  }

  return (
    <section className="card">
      <div className="day-nav">
        <button className="ghost" onClick={() => shiftDay(-1)} aria-label="Önceki gün">‹</button>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="ghost" onClick={() => shiftDay(1)} aria-label="Sonraki gün">›</button>
        {date !== todayISO() && <button className="secondary small" onClick={() => setDate(todayISO())}>Bugün</button>}
      </div>
      <h3>{formatDate(date)} {list.length > 0 && <span className="count">{done}/{list.length}</span>}</h3>
      {list.length > 0 && (
        <div className="progress" aria-hidden><span style={{ width: `${(done / list.length) * 100}%` }} /></div>
      )}
      {list.length === 0 ? (
        <p className="empty">Bu gün için görev yok. Aşağıdan ekleyebilirsin.</p>
      ) : (
        <ul className="todos">
          {list.map((t) => (
            <li key={t.id} className={t.done ? 'done' : ''}>
              <label>
                <input type="checkbox" checked={t.done} onChange={() => setTodos(todos.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} />
                <span>{t.text}</span>
              </label>
              <button className="ghost" aria-label="Sil" onClick={() => setTodos(todos.filter((x) => x.id !== t.id))}>✕</button>
            </li>
          ))}
        </ul>
      )}
      <form className="inline-form" onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Yeni görev (ör. VTYS lab raporu)" maxLength={200} />
        <button type="submit">Ekle</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  )
}

function Exams() {
  const [courses] = useStored<Course[]>('courses', [])
  const [exams, setExams] = useStored<Exam[]>('exams', [])
  const [courseId, setCourseId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [topics, setTopics] = useState('')
  const [error, setError] = useState('')

  const nameOf = (id: string) => courses.find((c) => c.id === id)?.name ?? 'Silinmiş ders'

  function add(e: React.FormEvent) {
    e.preventDefault()
    if (!courseId) return setError('Önce bir ders seç.')
    if (!date) return setError('Sınav tarihini seç.')
    setExams([...exams, { id: newId(), courseId, date, time, topics: topics.trim() }])
    setDate('')
    setTime('')
    setTopics('')
    setError('')
  }

  const upcoming = [...exams].filter((x) => daysUntil(x.date) >= 0).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const past = exams.filter((x) => daysUntil(x.date) < 0)

  // Sınav haftası şeridi: ilk yaklaşan sınavdan itibaren 7 gün
  const start = upcoming[0]?.date
  const week: string[] = []
  if (start) {
    const [y, m, d] = start.split('-').map(Number)
    for (let i = 0; i < 7; i++) {
      const nd = new Date(y, m - 1, d + i)
      week.push(`${nd.getFullYear()}-${String(nd.getMonth() + 1).padStart(2, '0')}-${String(nd.getDate()).padStart(2, '0')}`)
    }
  }

  if (courses.length === 0) {
    return (
      <section className="card">
        <p className="empty">Sınav eklemek için önce “Derslerim” sekmesinden derslerini ekle.</p>
      </section>
    )
  }

  return (
    <div className="stack">
      {week.length > 0 && (
        <section className="card">
          <h3>Sınav haftası</h3>
          <div className="week">
            {week.map((d) => {
              const dayExams = upcoming.filter((x) => x.date === d)
              const [y, m, dd] = d.split('-').map(Number)
              const dt = new Date(y, m - 1, dd)
              return (
                <div key={d} className={'week-day' + (dayExams.length ? ' has' : '')}>
                  <small>{dt.toLocaleDateString('tr-TR', { weekday: 'short' })}</small>
                  <strong>{dd}</strong>
                  {dayExams.map((x) => <span key={x.id} className="chip">{nameOf(x.courseId)}{x.time && ` ${x.time}`}</span>)}
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section className="card">
        <h3>Yaklaşan sınavlar <span className="count">{upcoming.length}</span></h3>
        {upcoming.length === 0 ? (
          <p className="empty">Yaklaşan sınav yok. Rahat bir nefes al.</p>
        ) : (
          <ul className="exam-list">
            {upcoming.map((x) => {
              const n = daysUntil(x.date)
              return (
                <li key={x.id}>
                  <div>
                    <strong>{nameOf(x.courseId)}</strong>
                    <small>{formatDate(x.date)}{x.time && ` · ${x.time}`}</small>
                    {x.topics && <p className="muted">{x.topics}</p>}
                  </div>
                  <span className={'badge' + (n <= 3 ? ' urgent' : '')}>{n === 0 ? 'Bugün' : `${n} gün`}</span>
                  <button className="ghost" aria-label="Sil" onClick={() => setExams(exams.filter((e) => e.id !== x.id))}>✕</button>
                </li>
              )
            })}
          </ul>
        )}
        {past.length > 0 && (
          <button className="secondary small" onClick={() => setExams(exams.filter((x) => daysUntil(x.date) >= 0))}>
            Geçmiş {past.length} sınavı temizle
          </button>
        )}
      </section>

      <form className="card add-form" onSubmit={add}>
        <h3>Sınav ekle</h3>
        <div className="fields">
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} aria-label="Ders">
            <option value="">Ders seç</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Tarih" />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Saat" className="short" />
        </div>
        <input value={topics} onChange={(e) => setTopics(e.target.value)} placeholder="Konular (isteğe bağlı)" maxLength={300} />
        {error && <p className="error" role="alert">{error}</p>}
        <div className="buttons"><button type="submit">Ekle</button></div>
      </form>
    </div>
  )
}

function Courses() {
  const [courses, setCourses] = useStored<Course[]>('courses', [])
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  function add(e: React.FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) return setError('Ders adı boş olamaz.')
    if (courses.some((c) => c.name.toLowerCase() === n.toLowerCase())) return setError('Bu ders zaten ekli.')
    const c = { id: newId(), name: n, notes: '' }
    setCourses([...courses, c])
    setOpenId(c.id)
    setName('')
    setError('')
  }

  return (
    <div className="stack">
      <form className="card inline-form" onSubmit={add}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ders adı (ör. Web Programlama)" maxLength={80} />
        <button type="submit">Ders ekle</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {courses.length === 0 ? (
        <section className="card"><p className="empty">Henüz ders yok. Bu dönem aldığın dersleri ekle, her birine not tutabilirsin.</p></section>
      ) : (
        courses.map((c) => (
          <section key={c.id} className="card course">
            <button className="course-head" onClick={() => setOpenId(openId === c.id ? null : c.id)} aria-expanded={openId === c.id}>
              <strong>{c.name}</strong>
              <small>{c.notes ? `${c.notes.length} karakter not` : 'Not yok'}</small>
              <span>{openId === c.id ? '−' : '+'}</span>
            </button>
            {openId === c.id && (
              <>
                <textarea rows={6} maxLength={10000} value={c.notes} placeholder="Ders notların, ödevler, hocanın söyledikleri..." onChange={(e) => setCourses(courses.map((x) => (x.id === c.id ? { ...x, notes: e.target.value } : x)))} />
                <div className="buttons">
                  <button className="danger" onClick={() => { if (confirm(`"${c.name}" dersi ve notları silinsin mi?`)) setCourses(courses.filter((x) => x.id !== c.id)) }}>Dersi sil</button>
                </div>
              </>
            )}
          </section>
        ))
      )}
    </div>
  )
}
