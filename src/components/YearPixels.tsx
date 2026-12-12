import { useState } from 'react'
import { useStored } from '../storage'

type Todo = { date: string; done: boolean }
type Film = { addedOn?: string }

const KINDS = [
  { key: 'book', label: 'Kitap', color: 'var(--px-book)' },
  { key: 'film', label: 'Film / dizi', color: 'var(--px-film)' },
  { key: 'study', label: 'Ders', color: 'var(--px-study)' },
] as const

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const DAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz']

/** Bir günün renklerini karıştırır: 2 etkinlik çapraz ikiye, 3 etkinlik üç şeride bölünür. */
function fill(colors: string[]) {
  if (colors.length === 0) return undefined
  if (colors.length === 1) return colors[0]
  if (colors.length === 2) return `linear-gradient(135deg, ${colors[0]} 0 50%, ${colors[1]} 50% 100%)`
  return `linear-gradient(135deg, ${colors[0]} 0 33.3%, ${colors[1]} 33.3% 66.6%, ${colors[2]} 66.6% 100%)`
}

/**
 * "Odanın yılı": her gün bir kare. Veriler kullanıcının zaten girdiklerinden gelir,
 * ekstra bir şey yazmak gerekmez.
 */
export default function YearPixels({ todos, onPickDay }: { todos: Todo[]; onPickDay: (iso: string) => void }) {
  const [log] = useStored<Record<string, number>>('readLog', {})
  const [films] = useStored<Film[]>('films', [])
  const [range, setRange] = useState<'13w' | 'year'>('13w')

  const filmDays: Record<string, number> = {}
  films.forEach((f) => f.addedOn && (filmDays[f.addedOn] = (filmDays[f.addedOn] ?? 0) + 1))
  const studyDays: Record<string, number> = {}
  todos.forEach((t) => t.done && (studyDays[t.date] = (studyDays[t.date] ?? 0) + 1))

  // haftalar: sütun, günler: satır (Pazartesi başlar)
  const today = new Date()
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const endMonday = new Date(end)
  endMonday.setDate(end.getDate() - ((end.getDay() + 6) % 7))
  const weeks = range === '13w' ? 13 : Math.ceil(((end.getTime() - new Date(end.getFullYear(), 0, 1).getTime()) / 86400000 + 7) / 7)
  const start = new Date(endMonday)
  start.setDate(endMonday.getDate() - (weeks - 1) * 7)

  const cols = Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const day = new Date(start)
      day.setDate(start.getDate() + w * 7 + d)
      const k = iso(day)
      const future = day > end
      const parts: { color: string; text: string }[] = []
      if ((log[k] ?? 0) > 0) parts.push({ color: KINDS[0].color, text: `${log[k]} sayfa` })
      if (filmDays[k]) parts.push({ color: KINDS[1].color, text: `${filmDays[k]} film/dizi` })
      if (studyDays[k]) parts.push({ color: KINDS[2].color, text: `${studyDays[k]} görev` })
      return { k, day, future, parts }
    }),
  )

  const all = cols.flat().filter((c) => !c.future)
  const active = all.filter((c) => c.parts.length).length
  const mixed = all.filter((c) => c.parts.length > 1).length
  const monthOf = (w: number) => {
    const first = cols[w][0].day
    return first.getDate() <= 7 ? first.toLocaleDateString('tr-TR', { month: 'short' }) : ''
  }

  return (
    <section className="card pixels">
      <div className="row-between">
        <div>
          <h3>Odanın yılı</h3>
          <span className="mono-label">{active} dolu gün · {mixed} karışık gün</span>
        </div>
        <div className="view-toggle" role="radiogroup" aria-label="Aralık">
          <button className={range === '13w' ? 'on' : ''} onClick={() => setRange('13w')}>13 hafta</button>
          <button className={range === 'year' ? 'on' : ''} onClick={() => setRange('year')}>bu yıl</button>
        </div>
      </div>

      <div className="px-scroll">
        <div className={'px-grid ' + (range === '13w' ? 'short' : 'year')} style={{ gridTemplateColumns: `22px repeat(${weeks}, var(--px))` }}>
          <span />
          {cols.map((_, w) => <span key={'m' + w} className="px-month">{monthOf(w)}</span>)}
          {DAYS.map((label, d) => (
            <div key={label} className="px-row" style={{ display: 'contents' }}>
              <span className="px-day">{d % 2 === 0 ? label : ''}</span>
              {cols.map((col) => {
                const c = col[d]
                const tip = `${c.day.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}${c.parts.length ? ': ' + c.parts.map((p) => p.text).join(' · ') : ': boş'}`
                return (
                  <button
                    key={c.k}
                    className={'px' + (c.future ? ' future' : '') + (c.parts.length ? ' full' : '') + (c.k === iso(end) ? ' today' : '')}
                    style={{ background: fill(c.parts.map((p) => p.color)) }}
                    title={tip}
                    aria-label={tip}
                    disabled={c.future}
                    onClick={() => onPickDay(c.k)}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="px-legend">
        {KINDS.map((k) => <span key={k.key}><i style={{ background: k.color }} />{k.label}</span>)}
        <span><i style={{ background: fill([KINDS[0].color, KINDS[1].color]) }} />ikisi birden</span>
        <span><i style={{ background: fill([KINDS[0].color, KINDS[1].color, KINDS[2].color]) }} />üçü birden</span>
        <span><i className="empty" />boş</span>
      </div>
    </section>
  )
}
