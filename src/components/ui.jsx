import { Children, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon, { iconFor } from './Icon'
import { useStore } from '../context/Store'
export const Section = ({ title, sub, children }) => <section className="s">{title && <h2><Icon name={iconFor(title)} size={20} />{title}</h2>}{sub && <p>{sub}</p>}{children}</section>
export const Pic = ({ src, alt = '', tall }) => <img className={tall ? 'pic tall' : 'pic'} src={src} alt={alt} loading="lazy" />
export const Card = ({ tag, title, children, img, to: Wrap }) => <article className="c">{img && <Pic src={img} />}{tag && <small>{tag}</small>}<h3>{title}</h3>{children}{Wrap && <span className="go">{Wrap}<Icon name="right" /></span>}</article>
export const Grid = ({ children, className = '', empty = 'No information yet.' }) => (Children.toArray(children).length ? <div className={`grid ${className}`}>{children}</div> : <p className="none">{empty}</p>)
export const Table = ({ head, rows, scroll, className = '' }) => (
  <div className={`t ${scroll ? 'scroll' : ''} ${className}`} tabIndex={scroll ? 0 : undefined}><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>) : <tr><td colSpan={head.length}>No information to show yet.</td></tr>}</tbody></table></div>
)
export const Timeline = ({ items }) => <div className="tl">{items.map(([t, list], i) => <div key={i}><h3>{t}</h3><ul>{list.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div>
export const lines = (s = '') => String(s).split('\n').filter(Boolean).map((l) => l.split('|').map((x) => x.trim()))
// filters: [[field, label]]. rank is numbered after the filters, so it is the rank inside the chosen group;
// searching only finds a row and keeps its rank.
export function useFilters(list, filters, search, placeholder = 'Search') {
  const [v, setV] = useState({})
  const [query, setQuery] = useState('')
  const ranked = list.filter((x) => filters.every(([k]) => !v[k] || String(x[k]) === v[k])).map((x, i) => ({ ...x, rank: i + 1 }))
  const shown = search ? ranked.filter((x) => String(x[search]).toLowerCase().includes(query.trim().toLowerCase())) : ranked
  const active = query || Object.values(v).some(Boolean)
  const bar = (<div className="toolbar" role="search">
    {search && <label className="grow"><span className="lbl">Search</span><span className="field"><Icon name="search" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={placeholder} /></span></label>}
    {filters.map(([k, label]) => <label key={k}><span className="lbl">{label}</span><select value={v[k] || ''} onChange={(e) => setV({ ...v, [k]: e.target.value })}><option value="">All</option>{[...new Set(list.map((x) => String(x[k])))].map((o) => <option key={o}>{o}</option>)}</select></label>)}
    <button type="button" className="reset" disabled={!active} onClick={() => { setV({}); setQuery('') }}><Icon name="close" size={14} />Clear</button>
    <p className="count" role="status">{shown.length} of {list.length} shown</p>
  </div>)
  return [shown, bar]
}
export function Leagues() {
  const { data } = useStore()
  return <Section title="Leagues we cover"><Grid className="leagues">{data.leagues.map((l) => <Card key={l.id} tag={l.level} title={l.name}><p>{l.about}</p></Card>)}</Grid></Section>
}
export function Calendar() {
  const { data } = useStore()
  return <Section title="Philippine Volleyball Calendar"><Grid empty="No events scheduled yet.">{data.calendar.map((e) => <article className="c" key={e.id}>{e.img && <img className="pic logo" src={e.img} alt={`${e.title} logo`} />}<small>{e.date}</small><h3>{e.title}</h3><p>{e.venue}</p>{/^https?:\/\//.test(e.website) && <a className="go" href={e.website} target="_blank" rel="noreferrer" aria-label={`${e.title}: official event page (opens in a new tab)`}><Icon name="external" />Official page</a>}</article>)}</Grid></Section>
}
export const Purpose = ({ title }) => <Section title={title} sub="The Philippines’ premier independent volleyball hub."><Grid>{[['Mission', 'Coverage that elevates', 'To deliver professional-grade volleyball coverage, analytics, and storytelling that elevates the sport across all levels.'], ['Vision', 'The trusted reference', 'To become the leading digital destination and trusted reference point for the global Filipino volleyball community.'], ['Goal', 'Grow the game', 'To amplify local talent, foster engaged fandom, and contribute to the long-term growth of Philippine volleyball.']].map(([a, b, c]) => <Card key={a} tag={a} title={b}><p>{c}</p></Card>)}</Grid></Section>
export const Locked = () => <><span className="blur" aria-hidden="true">00.00</span><span className="sr">Sign in to view</span></>
export const Back = ({ to, children }) => <Link className="back" to={to}><Icon name="left" />{children}</Link>
