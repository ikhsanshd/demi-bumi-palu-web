import { useEffect, useState } from 'react'

const ICONS = {
  chart: <><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></>,
  media: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 10h18M8 2v4M16 2v4" /></>,
  store: <><path d="M3 9l2-5h14l2 5" /><path d="M3 9v11h18V9" /><path d="M3 9h18" /></>,
  leaf: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" /><path d="M2 21c0-3 1.9-5.4 5.1-6" /></>,
  people: <><circle cx="9" cy="7" r="4" /><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" /><path d="M16 3.1a4 4 0 0 1 0 7.8M21 21v-2a4 4 0 0 0-3-3.9" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 18l-6-6 6-6" />,
  medal: <><circle cx="12" cy="9" r="6" /><path d="M8.5 14 7 22l5-3 5 3-1.5-8" /></>,
  pin: <><path d="M12 22c4-3 7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 3 8 7 11Z" /><circle cx="12" cy="11" r="2.5" /></>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 6l-10 7L2 6" /></>,
  chat: <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z" />,
  insta: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></>,
  link: <><rect x="2" y="2" width="20" height="20" rx="3" /><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" /></>,
  share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" /></>,
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
}

export function Icon({ name, size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name] || ICONS.leaf}
    </svg>
  )
}

export function Marquee({ items, className = '', reverse = false }) {
  if (!items?.length) return null
  const row = items.map((t, i) => <span key={i} className="mq-item">{t}<i className="mq-dot" /></span>)
  return (
    <div className={`marquee ${className}`} aria-hidden="true">
      <div className={`mq-track ${reverse ? 'rev' : ''}`}>{row}{row}</div>
    </div>
  )
}

// ---- Router kecil berbasis History API ----
const listeners = new Set()
export function navigate(to) {
  if (to === location.pathname + location.hash) return
  history.pushState({}, '', to)
  listeners.forEach((l) => l())
}
export function useLocation() {
  const get = () => ({ path: location.pathname.replace(/\/+$/, '') || '/', hash: location.hash.slice(1) })
  const [loc, setLoc] = useState(get)
  useEffect(() => {
    const on = () => setLoc(get())
    listeners.add(on)
    addEventListener('popstate', on)
    return () => { listeners.delete(on); removeEventListener('popstate', on) }
  }, [])
  return loc
}
export function Link({ to, children, onClick, ...rest }) {
  return (
    <a href={to} {...rest} onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
      e.preventDefault()
      onClick?.(e)
      navigate(to)
    }}>{children}</a>
  )
}
