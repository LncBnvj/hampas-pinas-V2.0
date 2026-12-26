import { useRef, useState, useEffect } from 'react'
export const PageHero = ({ mark, eyebrow, title, text }) => <header className="page-hero" data-mark={mark}><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{text}</p></header>
// Table that can be swiped, or moved with a slider on small screens.
export function SlideTable({ head, rows, className = '' }) {
  const box = useRef()
  const [at, setAt] = useState(0)
  const [max, setMax] = useState(0)
  useEffect(() => {
    const measure = () => setMax(box.current.scrollWidth - box.current.clientWidth)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [rows.length])
  return (<div className={`board ${className}`}>
    {max > 1 && <label className="slider-bar"><span>Slide to see more details</span><input type="range" min="0" max={max} value={at} onChange={(e) => { box.current.scrollLeft = Number(e.target.value); setAt(Number(e.target.value)) }} /></label>}
    <div className="board-scroll" ref={box} tabIndex={0} role="region" aria-label="Ranking table" onScroll={(e) => setAt(e.target.scrollLeft)}>
      <table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.length ? rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>) : <tr><td colSpan={head.length}>No information to show yet.</td></tr>}</tbody></table>
    </div>
  </div>)
}
export const Podium = ({ items }) => <ol className="podium">{items.map((x) => <li key={x.key} className={`place-${x.rank}`}><span className="medal">{x.rank}</span><img src={x.img} alt="" />{x.body}</li>)}</ol>
