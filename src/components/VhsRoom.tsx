import { formatDate } from '../storage'
import type { HoverInfo } from './HoverCard'
import type { Screen } from './Films'
import Mascot from './Mascot'

type Props = {
  items: Screen[]
  playing?: Screen
  onSelect: (id: string) => void
  onHover: (h: HoverInfo | null) => void
  onRate: (v: number) => void
  onAdd: () => void
}

/** Fotoğraftaki televizyon köşesi: TV'de poster, dolapta kasetler, yanda bilgi ve kumanda. */
export default function VhsRoom({ items, playing, onSelect, onRate, onAdd }: Props) {
  const idx = playing ? items.findIndex((x) => x.id === playing.id) : -1
  const ch = String(idx + 1).padStart(2, '0')
  const go = (d: number) => items.length && onSelect(items[(idx + d + items.length) % items.length].id)

  return (
    <section className="film-stage">
      <div className="ink-tv-stage">
        <div className="ink-tv-wrap">
          <span className="antenna a1" /><span className="antenna a2" />
          <button className="ink-tv" onClick={() => (items.length ? go(1) : onAdd())} aria-label={playing ? `Televizyon: ${playing.title}. Sonraki için dokun` : 'İlk DVD\'yi ekle'}>
            <span className="ink-tv-screen">
              {playing?.cover ? (
                <>
                  <img className="tv-bg" src={playing.cover} alt="" />
                  <img className="tv-poster" src={playing.cover} alt={playing.title + ' posteri'} />
                </>
              ) : playing ? (
                <span className="tv-title">{playing.title}</span>
              ) : (
                <span className="tv-title small">▶<br />ilk DVD'ni ekle</span>
              )}
              <span className="tv-static" key={playing?.id ?? 'off'} />
              {playing && <span className="tv-ch">no {ch}</span>}
            </span>
            <span className="ink-tv-side"><i className="k1" /><i className="k2" /><b /><b /><b /></span>
          </button>
          <div className="ink-tv-stand" />
        </div>
        <Mascot pose={playing ? 'happy' : 'sleep'} size={110} className="tv-mascot" />
      </div>

      <aside className="film-panel">
        {playing ? (
          <div className="vhs-info">
            <span className="mono-label light">{playing.type === 'dizi' ? 'dizi' : 'film'} · no {ch}</span>
            <div className="panel-head">
              {playing.cover && <img src={playing.cover} alt="" />}
              <div>
                <h3>{playing.title}</h3>
                <p className="dim">{[playing.year, playing.genre].filter(Boolean).join(' · ') || 'bilgi yok'}</p>
              </div>
            </div>
            <div className="big-score"><strong>{playing.rating}</strong><small>/5</small></div>
            <span className="stars md" aria-label="Puanı değiştir">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} className={n <= playing.rating ? 'on' : ''} onClick={() => onRate(n)} aria-label={`${n} puan`}>★</button>
              ))}
            </span>
            <dl>
              <div><dt>eklendi</dt><dd>{formatDate(playing.addedOn)}</dd></div>
              <div><dt>yorumun</dt><dd className="note-snip">{playing.note ? `“${playing.note}”` : '—'}</dd></div>
            </dl>
          </div>
        ) : (
          <div className="vhs-info">
            <span className="mono-label light">sinyal yok</span>
            <h3>Raf boş</h3>
            <p className="dim">İzlediğin ilk filmi ya da diziyi ekle; posteri televizyona, DVD'si rafa yerleşsin.</p>
            <button onClick={onAdd}>+ İlk DVD'yi ekle</button>
          </div>
        )}

        <div className="vcr-display real" aria-live="polite">
          <span>{playing ? '▶ PLAY' : '■ STOP'}</span>
          <span className="marquee"><span>{playing ? `${playing.title} · ${playing.rating}/5` : 'DVD yok'}</span></span>
          <span>NO{ch}</span>
        </div>

        <div className="remote real" role="group" aria-label="Kumanda">
          <span className="remote-led" />
          <button onClick={() => go(-1)} aria-label="Önceki kanal" disabled={items.length < 2}>◀ CH</button>
          <button onClick={() => go(1)} aria-label="Sonraki kanal" disabled={items.length < 2}>CH ▶</button>
          <button className="rec" onClick={onAdd} aria-label="DVD ekle">＋ Ekle</button>
        </div>

      </aside>
    </section>
  )
}
