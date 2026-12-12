/** Kuytu'nun maskotu "Damla": kitap okuyan sevimli bir mürekkep damlası. */
type Pose = 'read' | 'wave' | 'sleep' | 'happy'

export function MascotBody({ pose = 'read', x = 0, y = 0, s = 1 }: { pose?: Pose; x?: number; y?: number; s?: number }) {
  const sleeping = pose === 'sleep'
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className={'mascot pose-' + pose}>
      {/* gölge */}
      <ellipse cx="60" cy="112" rx="40" ry="6" className="ink-shadow" />
      <g className="mascot-bob">
        {/* tepe damlası ve kulak tutamları */}
        <path d="M60 2 C64 10 66 14 62 18 C58 20 55 16 56 12 C57 9 59 6 60 2 Z" className="ink" />
        <path d="M30 30 L26 10 L44 22 Z" className="ink" />
        <path d="M90 30 L94 10 L76 22 Z" className="ink" />
        {/* gövde + akan damlalar */}
        <path
          className="ink"
          d="M60 16 C90 16 106 38 106 64 C106 84 98 98 88 104 C86 112 82 116 79 110 C77 106 74 107 70 108 C66 116 60 118 58 110 C50 110 44 109 38 106 C34 112 28 113 28 106 C18 98 14 84 14 64 C14 38 30 16 60 16 Z"
        />
        {/* gözler */}
        {sleeping ? (
          <>
            <path d="M34 58 Q44 66 54 58" className="ink-line-w" />
            <path d="M66 58 Q76 66 86 58" className="ink-line-w" />
          </>
        ) : (
          <>
            <circle cx="44" cy="56" r="15" className="paper" />
            <circle cx="76" cy="56" r="15" className="paper" />
            <circle cx={pose === 'read' ? 47 : 44} cy={pose === 'read' ? 61 : 57} r="8" className="ink mascot-pupil" />
            <circle cx={pose === 'read' ? 79 : 76} cy={pose === 'read' ? 61 : 57} r="8" className="ink mascot-pupil" />
            <circle cx={pose === 'read' ? 44 : 41} cy={pose === 'read' ? 57 : 53} r="2.6" className="paper" />
            <circle cx={pose === 'read' ? 76 : 73} cy={pose === 'read' ? 57 : 53} r="2.6" className="paper" />
          </>
        )}
        {/* yanaklar + ağız */}
        <ellipse cx="30" cy="72" rx="6" ry="3.5" className="accent" />
        <ellipse cx="90" cy="72" rx="6" ry="3.5" className="accent" />
        <path d={pose === 'happy' || pose === 'wave' ? 'M52 74 Q60 84 68 74' : 'M54 76 Q60 80 66 76'} className="ink-line-w" />
        {/* bıyıklar */}
        <path d="M14 66 L2 62 M14 72 L1 74" className="ink-line" />
        <path d="M106 66 L118 62 M106 72 L119 74" className="ink-line" />

        {pose === 'read' && (
          <g className="mascot-book">
            <path d="M30 86 L60 92 L60 114 L30 108 Z" className="paper ink-stroke" />
            <path d="M90 86 L60 92 L60 114 L90 108 Z" className="paper ink-stroke" />
            <path d="M36 94 L54 97 M36 100 L54 103 M66 97 L84 94 M66 103 L84 100" className="ink-line thin" />
            <path d="M74 88 L74 100 L77 97 L80 100 L80 87" className="accent" />
          </g>
        )}
        {pose === 'wave' && <path d="M104 60 Q118 44 112 32" className="ink-line arm" />}
        {sleeping && <text x="96" y="20" className="zzz-ink">z z</text>}
      </g>
    </g>
  )
}

export default function Mascot({ pose = 'read', size = 120, className = '' }: { pose?: Pose; size?: number; className?: string }) {
  return (
    <svg className={'mascot-svg ' + className} width={size} height={size} viewBox="-4 -4 128 128" aria-hidden>
      <MascotBody pose={pose} />
    </svg>
  )
}
