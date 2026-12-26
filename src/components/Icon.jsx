const P = {
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  play: 'M7 4l13 8-13 8z', book: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a4 4 0 0 0 4 4M16 6h4a4 4 0 0 1-4 4M12 13v4M8 20h8M9 20l1-3h4l1 3',
  team: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 7M18 14a7 7 0 0 1 4 7', flag: 'M5 22V3h13l-3 5 3 5H5',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', news: 'M4 4h13v16H6a2 2 0 0 1-2-2zM17 9h3v9a2 2 0 0 1-3 2M7 8h7M7 12h7M7 16h4',
  swap: 'M4 8h15l-4-4M20 16H5l4 4', info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7h.01', send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
  right: 'M4 12h16M13 5l7 7-7 7', left: 'M20 12H4M11 5l-7 7 7 7', search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4-4', filter: 'M3 4h18l-7 8v7l-4 2v-9z',
  menu: 'M4 6h16M4 12h16M4 18h16', close: 'M6 6l12 12M18 6L6 18', login: 'M14 3h6v18h-6M3 12h12M11 8l4 4-4 4', logout: 'M10 3H4v18h6M9 12h12M17 8l4 4-4 4',
  user: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM3 22a9 9 0 0 1 18 0', shield: 'M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z', plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4L20 8l-4-4L4 16zM14 6l4 4', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', check: 'M4 12l5 5L20 6', calendar: 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',
  chart: 'M4 20V4M4 20h16M8 16v-5M13 16V7M18 16v-9', star: 'M12 2l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z', clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
}
export default function Icon({ name, size = 18 }) {
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={P[name] || P.right} /></svg>
}
const RULES = [['rank|movers|top 5', 'trophy'], ['match|calendar|roadmap', 'calendar'], ['result|statistic|computed', 'chart'], ['award', 'star'], ['history|career', 'clock'], ['team|lineup|coach|pool|company|position', 'team'], ['alas', 'flag'], ['watch', 'eye'], ['transfer', 'swap'], ['stor|news|feature|biography|announce|for you', 'news'], ['request|submit', 'send'], ['unlock|admin', 'shield'], ['league', 'trophy'], ['information|about|why|physical', 'info']]
export const iconFor = (title = '') => RULES.find(([words]) => new RegExp(words, 'i').test(title))?.[1] || 'star'
