import { createPortal } from 'react-dom'
/** Fareyle üzerine gelinen kitap/DVD için yüzen kart: kapak, isim, puan. */
export type HoverInfo = { rect: DOMRect; title: string; sub?: string; rating: number; cover?: string; color: string; badge?: string; note?: string; no?: string }

export default function HoverCard({ info }: { info: HoverInfo | null }) {
  if (!info) return null
  const W = 190
  const left = Math.min(Math.max(8, info.rect.left + info.rect.width / 2 - W / 2), window.innerWidth - W - 8)
  const above = info.rect.top > 300
  const style: React.CSSProperties = above
    ? { left, top: info.rect.top - 12, transform: 'translateY(-100%)', width: W }
    : { left, top: info.rect.bottom + 12, width: W }
  return createPortal(
    <div className="hover-card" style={style} role="tooltip">
      {info.cover ? (
        <img src={info.cover} alt="" loading="lazy" />
      ) : (
        <div className="hc-nocover" style={{ background: info.color }}><span>{info.title}</span></div>
      )}
      <strong>{info.no && <span className="hc-no">{info.no}</span>}{info.title}</strong>
      {info.sub && <small>{info.sub}</small>}
      <span className="hc-stars" aria-label={`${info.rating} / 5`}>
        {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= info.rating ? 'on' : ''}>★</span>)}
        <em>{info.rating ? `${info.rating}/5` : 'puan yok'}</em>
      </span>
      {info.note && <p className="hc-note">“{info.note.length > 110 ? info.note.slice(0, 110) + '…' : info.note}”</p>}
      {info.badge && <span className="hc-badge">{info.badge}</span>}
    </div>,
    document.body,
  )
}
