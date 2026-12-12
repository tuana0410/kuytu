import { useState } from 'react'
import { daysUntil, formatDate, newId, todayISO, useStored } from '../storage'

type Letter = { id: string; writtenOn: string; openOn: string; sealed: string; read: boolean }

// Mektup içeriği göz ucuyla okunmasın diye kodlanarak saklanır (şifreleme değildir).
const seal = (s: string) => btoa(unescape(encodeURIComponent(s)))
const unseal = (s: string) => {
  try {
    return decodeURIComponent(escape(atob(s)))
  } catch {
    return '(Bu mektup okunamadı.)'
  }
}

function nextYear(): string {
  const d = new Date()
  return `${d.getFullYear() + 1}-01-01`
}

export default function Letters() {
  const [letters, setLetters] = useStored<Letter[]>('letters', [])
  const [body, setBody] = useState('')
  const [openOn, setOpenOn] = useState(nextYear())
  const [error, setError] = useState('')
  const [reading, setReading] = useState<string | null>(null)
  const [justSealed, setJustSealed] = useState(false)

  const now = new Date()
  const isNewYearSeason = now.getMonth() === 0 || (now.getMonth() === 11 && now.getDate() >= 20)

  function send(e: React.FormEvent) {
    e.preventDefault()
    const text = body.trim()
    if (text.length < 10) return setError('Mektubun en az 10 karakter olmalı.')
    if (!openOn) return setError('Açılış tarihi seç.')
    if (daysUntil(openOn) < 1) return setError('Açılış tarihi en erken yarın olabilir.')
    setLetters([...letters, { id: newId(), writtenOn: todayISO(), openOn, sealed: seal(text), read: false }])
    setBody('')
    setError('')
    setJustSealed(true)
    setTimeout(() => setJustSealed(false), 2500)
  }

  const sorted = [...letters].sort((a, b) => a.openOn.localeCompare(b.openOn))
  const ready = sorted.filter((l) => daysUntil(l.openOn) <= 0)
  const locked = sorted.filter((l) => daysUntil(l.openOn) > 0)
  const current = letters.find((l) => l.id === reading)

  function openLetter(l: Letter) {
    setReading(l.id)
    if (!l.read) setLetters(letters.map((x) => (x.id === l.id ? { ...x, read: true } : x)))
  }

  return (
    <div className="stack">
      {isNewYearSeason && (
        <div className="banner">✉️ Yeni yıl geliyor. Bir yıl sonraki kendine ne söylemek istersin?</div>
      )}

      {ready.some((l) => !l.read) && (
        <div className="banner accent">📬 Açılmayı bekleyen {ready.filter((l) => !l.read).length} mektubun var!</div>
      )}

      {current && (
        <section className="card letter-paper">
          <div className="detail-head">
            <small className="muted">{formatDate(current.writtenOn)} tarihinde yazdın</small>
            <button className="ghost" onClick={() => setReading(null)} aria-label="Kapat">✕</button>
          </div>
          <p className="letter-body">{unseal(current.sealed)}</p>
          <div className="buttons">
            <button className="danger" onClick={() => { if (confirm('Bu mektup kalıcı olarak silinsin mi?')) { setLetters(letters.filter((l) => l.id !== current.id)); setReading(null) } }}>Mektubu sil</button>
          </div>
        </section>
      )}

      <form className="card add-form" onSubmit={send}>
        <h3>Gelecekteki kendime</h3>
        <textarea rows={7} value={body} onChange={(e) => setBody(e.target.value)} maxLength={10000} placeholder="Sevgili gelecekteki ben, şu an..." />
        <div className="fields">
          <label className="inline-label">
            Şu tarihte açılsın
            <input type="date" value={openOn} min={todayISO()} onChange={(e) => setOpenOn(e.target.value)} />
          </label>
        </div>
        <p className="hint">Mühürlenen mektup açılış gününe kadar okunamaz, sen bile okuyamazsın.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="buttons"><button type="submit">{justSealed ? 'Mühürlendi ✓' : 'Mühürle ve sakla'}</button></div>
      </form>

      <section className="card">
        <h3>Mektup kutum <span className="count">{letters.length}</span></h3>
        {letters.length === 0 ? (
          <p className="empty">Henüz mektup yok. İlk mektubunu yaz, gelecekte seni beklesin.</p>
        ) : (
          <div className="envelopes">
            {ready.map((l) => (
              <button key={l.id} className={'envelope open' + (l.read ? ' read' : '')} onClick={() => openLetter(l)}>
                <span className="seal">{l.read ? '✓' : '!'}</span>
                <strong>{l.read ? 'Okundu' : 'Açılabilir'}</strong>
                <small>{formatDate(l.writtenOn)} tarihli</small>
              </button>
            ))}
            {locked.map((l) => (
              <div key={l.id} className="envelope locked" aria-label="Kilitli mektup">
                <span className="seal">🔒</span>
                <strong>{daysUntil(l.openOn)} gün kaldı</strong>
                <small>{formatDate(l.openOn)} tarihinde açılacak</small>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
