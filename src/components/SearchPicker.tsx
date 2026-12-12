import { useEffect, useState } from 'react'

type Hit = { key: string; title: string; cover?: string }

/** İsim yazınca veri kaynağında arayan, kapaklı sonuç listesi gösteren arama kutusu. */
export default function SearchPicker<T extends Hit>({
  placeholder,
  search,
  render,
  onPick,
  initial = '',
}: {
  placeholder: string
  search: (q: string, signal: AbortSignal) => Promise<T[]>
  render: (h: T) => React.ReactNode
  onPick: (h: T) => void
  initial?: string
}) {
  const [q, setQ] = useState(initial)
  const [hits, setHits] = useState<T[]>([])
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'done'>('idle')

  useEffect(() => {
    if (q.trim().length < 2) {
      setHits([])
      setState('idle')
      return
    }
    const ctrl = new AbortController()
    setState('loading')
    const t = setTimeout(() => {
      search(q, ctrl.signal)
        .then((r) => { setHits(r); setState('done') })
        .catch((e) => { if (e?.name !== 'AbortError') setState('error') })
    }, 400)
    return () => { clearTimeout(t); ctrl.abort() }
  }, [q, search])

  return (
    <div className="picker">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {state === 'loading' && <div className="picker-msg"><span className="spinner" /> Aranıyor…</div>}
      {state === 'error' && <div className="picker-msg error-text">Arama şu an yapılamadı. İnternetini kontrol et ya da bilgileri elle gir.</div>}
      {state === 'done' && hits.length === 0 && <div className="picker-msg">Sonuç bulunamadı. Bilgileri aşağıya elle girebilirsin.</div>}
      {hits.length > 0 && (
        <ul className="picker-list">
          {hits.map((h) => (
            <li key={h.key}>
              <button type="button" onClick={() => { onPick(h); setHits([]); setState('idle') }}>
                {h.cover ? <img src={h.cover} alt="" loading="lazy" /> : <span className="no-cover">?</span>}
                <span className="picker-text">{render(h)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
