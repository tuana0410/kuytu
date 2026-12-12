import { useEffect, useState } from 'react'
import { daysUntil, newId, todayISO, useStored } from '../storage'

export type Priority = 'low' | 'mid' | 'high'
export type Todo = { id: string; date: string; text: string; done: boolean; time?: string; courseId?: string; priority?: Priority }
export type Course = { id: string; name: string; notes: string; color?: string }
export type Exam = { id: string; courseId: string; date: string; time: string; topics: string }
export type ClassSlot = { id: string; courseId: string; day: number; start: string; end: string; place: string }

export const COURSE_COLORS = ['#f28b82', '#7fb3d5', '#f7c873', '#8fd3b6', '#b39ddb', '#f4a7b9', '#3e5c76', '#e8a87c']
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0)
export const colorOf = (c?: Course) => c?.color ?? (c ? COURSE_COLORS[hash(c.id) % COURSE_COLORS.length] : '#cfcbe0')
const textOn = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 150 ? '#1b1b2f' : '#ffffff'
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d) }
const mondayOf = (s: string) => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d) }
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0) }
const DAY = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
const PRIO: Record<Priority, string> = { low: 'Düşük', mid: 'Orta', high: 'Yüksek' }

export function usePlannerData() {
  const [courses] = useStored<Course[]>('courses', [])
  const [exams] = useStored<Exam[]>('exams', [])
  const [slots, setSlots] = useStored<ClassSlot[]>('classSlots', [])
  const course = (id?: string) => courses.find((c) => c.id === id)
  return { courses, exams, slots, setSlots, course }
}

function useEsc(onClose: () => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
}

function CourseTag({ c }: { c?: Course }) {
  if (!c) return null
  const bg = colorOf(c)
  return <span className="course-tag" style={{ background: bg, color: textOn(bg) }}>{c.name}</span>
}

function dueLabel(date: string) {
  const n = daysUntil(date)
  if (n < 0) return { text: `${-n} gün gecikti`, cls: 'late' }
  if (n === 0) return { text: 'Bugün', cls: 'today' }
  if (n === 1) return { text: 'Yarın', cls: 'soon' }
  return { text: parse(date).toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' }), cls: '' }
}

/* ------------------- Görev ekleme ------------------- */
export function TaskModal({ courses, initialDate, onAdd, onClose }: { courses: Course[]; initialDate: string; onAdd: (t: Todo) => void; onClose: () => void }) {
  useEsc(onClose)
  const [text, setText] = useState('')
  const [date, setDate] = useState(initialDate)
  const [time, setTime] = useState('')
  const [courseId, setCourseId] = useState('')
  const [priority, setPriority] = useState<Priority>('mid')
  const [error, setError] = useState('')
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return setError('Görev adı boş olamaz.')
    if (!date) return setError('Bir tarih seç.')
    onAdd({ id: newId(), text: text.trim().slice(0, 200), date, time: time || undefined, courseId: courseId || undefined, priority, done: false })
  }
  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head"><h3>Görev / ödev ekle</h3><button type="button" className="ghost" onClick={onClose} aria-label="Kapat">✕</button></div>
        <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Ör. VTYS lab raporu" maxLength={200} />
        <div className="fields">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Teslim tarihi" />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Saat (isteğe bağlı)" className="short" />
        </div>
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} aria-label="Ders">
          <option value="">Ders yok</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="segmented" role="radiogroup" aria-label="Öncelik">
          {(['low', 'mid', 'high'] as Priority[]).map((p) => <button type="button" key={p} className={priority === p ? 'on' : ''} onClick={() => setPriority(p)}>{PRIO[p]}</button>)}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="buttons"><button type="submit">Ekle</button></div>
      </form>
    </div>
  )
}

/* ------------------- Ders saati ekleme / silme ------------------- */
function SlotModal({ courses, slot, onSave, onDelete, onClose }: { courses: Course[]; slot?: Partial<ClassSlot>; onSave: (s: ClassSlot) => void; onDelete?: () => void; onClose: () => void }) {
  useEsc(onClose)
  const [courseId, setCourseId] = useState(slot?.courseId ?? courses[0]?.id ?? '')
  const [day, setDay] = useState(slot?.day ?? 0)
  const [start, setStart] = useState(slot?.start ?? '09:00')
  const [end, setEnd] = useState(slot?.end ?? '10:30')
  const [place, setPlace] = useState(slot?.place ?? '')
  const [error, setError] = useState('')
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!courseId) return setError('Önce "Derslerim" sekmesinden bir ders ekle.')
    if (!start || !end || mins(end) <= mins(start)) return setError('Bitiş saati başlangıçtan sonra olmalı.')
    onSave({ id: slot?.id ?? newId(), courseId, day, start, end, place: place.trim().slice(0, 40) })
  }
  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head"><h3>{slot?.id ? 'Ders saatini düzenle' : 'Ders saati ekle'}</h3><button type="button" className="ghost" onClick={onClose} aria-label="Kapat">✕</button></div>
        {courses.length === 0 ? <p className="empty">Henüz dersin yok. "Derslerim" sekmesinden ders ekleyince burada seçebilirsin.</p> : (
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} aria-label="Ders">
            {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
        <div className="day-pick" role="radiogroup" aria-label="Gün">
          {DAY.map((d, i) => <button type="button" key={d} className={day === i ? 'on' : ''} onClick={() => setDay(i)}>{d}</button>)}
        </div>
        <div className="fields">
          <label className="inline-label">Başlangıç<input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></label>
          <label className="inline-label">Bitiş<input type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        </div>
        <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Derslik (isteğe bağlı, ör. B-204)" maxLength={40} />
        {error && <p className="error" role="alert">{error}</p>}
        <div className="buttons">
          <button type="submit">Kaydet</button>
          {onDelete && <button type="button" className="danger" onClick={onDelete}>Sil</button>}
        </div>
      </form>
    </div>
  )
}

type Props = { todos: Todo[]; setTodos: (t: Todo[]) => void; date: string; setDate: (d: string) => void; onOpenDay: (d: string) => void }

/* ------------------- Özet (pano) ------------------- */
export function Overview({ todos, setTodos, date, onOpenDay }: Props) {
  const { courses, exams, course } = usePlannerData()
  const [adding, setAdding] = useState(false)
  const today = todayISO()
  const weekStart = mondayOf(today)
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const thisWeek = todos.filter((t) => weekDays.includes(t.date))
  const open = todos.filter((t) => !t.done)
  const overdue = open.filter((t) => t.date < today)
  const dueToday = open.filter((t) => t.date === today)
  const done = todos.filter((t) => t.done).length
  const upcoming = [...open].sort((a, b) => (a.date + (a.time ?? '99')).localeCompare(b.date + (b.time ?? '99'))).slice(0, 7)
  const nextExams = [...exams].filter((e) => daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4)
  const toggle = (id: string) => setTodos(todos.map((x) => (x.id === id ? { ...x, done: !x.done } : x)))
  const hour = new Date().getHours()
  const hello = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar'

  return (
    <div className="overview">
      <section className="hero-card">
        <span className="hero-eyebrow">{hello} · bu hafta</span>
        <h2>{thisWeek.filter((t) => !t.done).length} şey yapılacak</h2>
        <p>{dueToday.length} tanesi bugün · {overdue.length} gecikmiş</p>
        <div className="buttons">
          <button onClick={() => setAdding(true)}>+ Görev ekle</button>
          <button className="secondary" onClick={() => onOpenDay(today)}>Bugüne git</button>
        </div>
        <span className="hero-doodle" aria-hidden>📚</span>
      </section>

      <div className="stat-row">
        <div className="stat s1"><span>📅 bu hafta</span><b>{thisWeek.length}</b></div>
        <div className="stat s2"><span>⏰ gecikmiş</span><b>{overdue.length}</b></div>
        <div className="stat s3"><span>✅ tamamlanan</span><b>{done}<small> / {todos.length}</small></b></div>
        <div className="stat s4"><span>📝 sıradaki sınav</span><b>{nextExams[0] ? (daysUntil(nextExams[0].date) === 0 ? 'Bugün' : `${daysUntil(nextExams[0].date)} gün`) : '–'}</b></div>
      </div>

      <div className="overview-cols">
        <section className="card next-up">
          <div className="row-between"><h3>Sıradaki</h3><span className="mono-label">{open.length} açık görev</span></div>
          {upcoming.length === 0 ? <p className="empty">Yapılacak bir şey yok. Bir görev ekleyerek başla.</p> : (
            <ul>
              {upcoming.map((t, i) => {
                const due = dueLabel(t.date)
                return (
                  <li key={t.id} style={{ animationDelay: i * 40 + 'ms' }}>
                    <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} aria-label={`${t.text} tamamlandı`} />
                    <div>
                      <strong>{t.text}</strong>
                      <span className="chips">
                        <CourseTag c={course(t.courseId)} />
                        <span className={'due-chip ' + due.cls}>{due.text}{t.time && ` · ${t.time}`}</span>
                        {t.priority && <span className={'prio-chip ' + t.priority}>{PRIO[t.priority]}</span>}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="card exam-countdown">
          <div className="row-between"><h3>Sınav geri sayımı</h3><span className="mono-label">{exams.filter((e) => daysUntil(e.date) >= 0).length} yaklaşan</span></div>
          {nextExams.length === 0 ? <p className="empty">Yaklaşan sınav yok. "Sınav haftası" sekmesinden ekleyebilirsin.</p> : nextExams.map((e) => {
            const c = course(e.courseId)
            const n = daysUntil(e.date)
            const bg = colorOf(c)
            return (
              <div key={e.id} className="exam-row">
                <span className="exam-days" style={{ background: bg, color: textOn(bg) }}><b>{n}</b><small>gün</small></span>
                <div><strong>{c?.name ?? 'Sınav'}</strong><small>{parse(e.date).toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' })}{e.time && ` · ${e.time}`}</small></div>
              </div>
            )
          })}
        </section>
      </div>
      {adding && <TaskModal courses={courses} initialDate={date} onClose={() => setAdding(false)} onAdd={(t) => { setTodos([...todos, t]); setAdding(false) }} />}
    </div>
  )
}

/* ------------------- Haftalık saat çizelgesi ------------------- */
const H_START = 8
const H_END = 22
const PX_PER_MIN = 0.9

export function WeekView({ todos, setTodos, date, setDate, onOpenDay }: Props) {
  const { courses, exams, slots, setSlots, course } = usePlannerData()
  const [slotEdit, setSlotEdit] = useState<Partial<ClassSlot> | null>(null)
  const [adding, setAdding] = useState<string | null>(null)
  const start = mondayOf(date)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const today = todayISO()
  const label = `${parse(days[0]).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} – ${parse(days[6]).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })}`
  const height = (H_END - H_START) * 60 * PX_PER_MIN
  const top = (t: string) => Math.max(0, (mins(t) - H_START * 60) * PX_PER_MIN)
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes()

  type Block = { key: string; title: string; sub: string; start: string; end: string; color: string; onClick: () => void; kind: string; done?: boolean }

  return (
    <section className="card planner">
      <div className="planner-nav">
        <button className="ghost" onClick={() => setDate(addDays(start, -7))} aria-label="Önceki hafta">‹</button>
        <div><strong>{label}</strong><span className="mono-label">{slots.length} ders saati · {todos.filter((t) => days.includes(t.date)).length} görev</span></div>
        <button className="ghost" onClick={() => setDate(addDays(start, 7))} aria-label="Sonraki hafta">›</button>
      </div>
      <div className="buttons planner-actions">
        <button onClick={() => setSlotEdit({})}>+ Ders saati</button>
        <button className="secondary" onClick={() => setAdding(days.includes(today) ? today : days[0])}>+ Görev</button>
        {!days.includes(today) && <button className="secondary" onClick={() => setDate(today)}>Bu hafta</button>}
      </div>

      <div className="tg-scroll">
        <div className="tg">
          <div className="tg-head">
            <span />
            {days.map((d, i) => (
              <button key={d} className={'tg-day' + (d === today ? ' today' : '')} onClick={() => onOpenDay(d)}>
                <small>{DAY[i]}</small><b>{parse(d).getDate()}</b>
              </button>
            ))}
          </div>
          {/* saatsiz görevler */}
          <div className="tg-allday">
            <span className="tg-hour">gün boyu</span>
            {days.map((d) => (
              <div key={d} className="tg-allday-cell">
                {todos.filter((t) => t.date === d && !t.time).map((t) => (
                  <button key={t.id} className={'tg-chip' + (t.done ? ' done' : '')} style={{ background: colorOf(course(t.courseId)), color: textOn(colorOf(course(t.courseId))) }}
                    onClick={() => setTodos(todos.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} title="Tamamlandı olarak işaretle">
                    {t.done ? '✓ ' : ''}{t.text}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="tg-body" style={{ height }}>
            <div className="tg-hours">
              {Array.from({ length: H_END - H_START + 1 }, (_, i) => <span key={i} style={{ top: i * 60 * PX_PER_MIN }}>{String(H_START + i).padStart(2, '0')}:00</span>)}
            </div>
            {days.map((d, di) => {
              const blocks: Block[] = [
                ...slots.filter((s) => s.day === di).map((s) => {
                  const c = course(s.courseId)
                  return { key: s.id, title: c?.name ?? 'Ders', sub: `${s.start} – ${s.end}${s.place ? ' · ' + s.place : ''}`, start: s.start, end: s.end, color: colorOf(c), kind: 'class', onClick: () => setSlotEdit(s) }
                }),
                ...exams.filter((e) => e.date === d && e.time).map((e) => {
                  const c = course(e.courseId)
                  const endM = mins(e.time) + 90
                  return { key: e.id, title: `📝 ${c?.name ?? 'Sınav'}`, sub: `sınav · ${e.time}`, start: e.time, end: `${String(Math.floor(endM / 60)).padStart(2, '0')}:${String(endM % 60).padStart(2, '0')}`, color: '#1b1b2f', kind: 'exam', onClick: () => {} }
                }),
                ...todos.filter((t) => t.date === d && t.time).map((t) => {
                  const c = course(t.courseId)
                  const endM = mins(t.time!) + 45
                  return { key: t.id, title: (t.done ? '✓ ' : '') + t.text, sub: t.time!, start: t.time!, end: `${String(Math.floor(endM / 60)).padStart(2, '0')}:${String(endM % 60).padStart(2, '0')}`, color: colorOf(c), kind: 'task', done: t.done, onClick: () => setTodos(todos.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x))) }
                }),
              ]
              return (
                <div key={d} className={'tg-col' + (d === today ? ' today' : '')} onDoubleClick={() => setSlotEdit({ day: di })}>
                  {Array.from({ length: H_END - H_START }, (_, i) => <i key={i} className="tg-line" style={{ top: (i + 1) * 60 * PX_PER_MIN }} />)}
                  {d === today && nowMin > H_START * 60 && nowMin < H_END * 60 && <span className="tg-now" style={{ top: (nowMin - H_START * 60) * PX_PER_MIN }} />}
                  {blocks.map((b, bi) => (
                    <button
                      key={b.key}
                      className={'tg-block ' + b.kind + (b.done ? ' done' : '')}
                      style={{ top: top(b.start), height: Math.max(26, (mins(b.end) - mins(b.start)) * PX_PER_MIN - 3), background: b.color, color: textOn(b.color), animationDelay: (di * 3 + bi) * 30 + 'ms' }}
                      onClick={(e) => { e.stopPropagation(); b.onClick() }}
                      title={`${b.title} · ${b.sub}`}
                    >
                      <strong>{b.title}</strong>
                      <small>{b.sub}</small>
                    </button>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <p className="hint">Boş bir güne çift tıklayarak ders saati ekleyebilir, bir derse tıklayarak düzenleyebilirsin. Saatli görevler takvime, saatsiz olanlar "gün boyu" satırına yerleşir.</p>

      {slotEdit && (
        <SlotModal
          courses={courses}
          slot={slotEdit}
          onClose={() => setSlotEdit(null)}
          onSave={(s) => { setSlots(slotEdit.id ? slots.map((x) => (x.id === s.id ? s : x)) : [...slots, s]); setSlotEdit(null) }}
          onDelete={slotEdit.id ? () => { setSlots(slots.filter((x) => x.id !== slotEdit.id)); setSlotEdit(null) } : undefined}
        />
      )}
      {adding && <TaskModal courses={courses} initialDate={adding} onClose={() => setAdding(null)} onAdd={(t) => { setTodos([...todos, t]); setAdding(null) }} />}
    </section>
  )
}

/* ------------------- Aylık görünüm ------------------- */
export function MonthView({ todos, date, setDate, onOpenDay }: Props) {
  const { exams, course } = usePlannerData()
  const base = parse(date)
  const first = new Date(base.getFullYear(), base.getMonth(), 1)
  const gridStart = mondayOf(iso(first))
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
  const visible = cells.slice(35).some((d) => parse(d).getMonth() === base.getMonth()) ? cells : cells.slice(0, 35)
  const today = todayISO()
  const inMonth = (s: string) => parse(s).getMonth() === base.getMonth() && parse(s).getFullYear() === base.getFullYear()
  const monthTodos = todos.filter((t) => inMonth(t.date))

  return (
    <section className="card planner">
      <div className="planner-nav">
        <button className="ghost" onClick={() => setDate(iso(new Date(base.getFullYear(), base.getMonth() - 1, 1)))} aria-label="Önceki ay">‹</button>
        <div>
          <strong>{base.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}</strong>
          <span className="mono-label">{monthTodos.filter((t) => t.done).length}/{monthTodos.length} görev · {exams.filter((e) => inMonth(e.date)).length} sınav</span>
        </div>
        <button className="ghost" onClick={() => setDate(iso(new Date(base.getFullYear(), base.getMonth() + 1, 1)))} aria-label="Sonraki ay">›</button>
      </div>
      <div className="month-grid">
        {DAY.map((d) => <span key={d} className="month-dow">{d}</span>)}
        {visible.map((d, i) => {
          const list = todos.filter((t) => t.date === d)
          const ex = exams.filter((e) => e.date === d)
          const items = [
            ...ex.map((e) => ({ k: e.id, t: '📝 ' + (course(e.courseId)?.name ?? 'Sınav'), bg: '#1b1b2f', done: false })),
            ...list.map((t) => ({ k: t.id, t: t.text, bg: colorOf(course(t.courseId)), done: t.done })),
          ]
          return (
            <button key={d} className={'month-cell' + (inMonth(d) ? '' : ' out') + (d === today ? ' today' : '')} style={{ animationDelay: Math.min(i, 30) * 12 + 'ms' }} onClick={() => onOpenDay(d)} aria-label={`${parse(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}: ${items.length} kayıt`}>
              <b>{parse(d).getDate()}</b>
              {items.slice(0, 3).map((it) => <span key={it.k} className={'mev' + (it.done ? ' done' : '')} style={{ background: it.bg, color: textOn(it.bg) }}>{it.t}</span>)}
              {items.length > 3 && <span className="mev more">+{items.length - 3}</span>}
            </button>
          )
        })}
      </div>
    </section>
  )
}
