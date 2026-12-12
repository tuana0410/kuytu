const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }

export const IconRoom = () => (
  <svg {...base}><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></svg>
)
export const IconBooks = () => (
  <svg {...base}><rect x="4" y="4" width="4" height="16" rx="1" /><rect x="9" y="6" width="4" height="14" rx="1" /><path d="m15 7 3.6-1 2.4 13.5-3.6 1z" /></svg>
)
export const IconTv = () => (
  <svg {...base}><rect x="3" y="7" width="18" height="12" rx="2.5" /><path d="m8 3 4 4 4-4" /><path d="M7 22h10" /></svg>
)
export const IconNotebook = () => (
  <svg {...base}><rect x="5" y="3" width="15" height="18" rx="2" /><path d="M9 3v18" /><path d="M3 7h3M3 12h3M3 17h3" /><path d="M12 8h5M12 12h5" /></svg>
)
export const IconMail = () => (
  <svg {...base}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
)
export const IconBack = () => (
  <svg {...base} width={24} height={24}><path d="m15 5-7 7 7 7" /></svg>
)
export const IconChat = () => (
  <svg {...base}><path d="M4 5h16v11H9l-5 4z" /></svg>
)
