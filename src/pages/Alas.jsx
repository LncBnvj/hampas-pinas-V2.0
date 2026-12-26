import { useState } from 'react'
import { useStore } from '../context/Store'
import { POSITIONS } from '../data/seed'
import Icon from '../components/Icon'
import PlayerPopup from '../components/PlayerPopup'

const GROUPS = ['Seniors', 'U21', 'U18', 'U16']
// Court order: front row left to right, then back row. Opposite roles sit diagonally.
const SLOTS = ['Outside Hitter', 'Middle Blocker', 'Opposite', 'Setter', 'Middle Blocker', 'Outside Hitter', 'Libero']

export default function Alas() {
  const { data } = useStore()
  const [group, setGroup] = useState('Seniors')
  const [pos, setPos] = useState('')
  const [person, setPerson] = useState(null)
  const squad = data.alas.filter((p) => p.group === group)
  const free = squad.filter((p) => p.role === 'Best seven')
  const court = SLOTS.map((slot) => { const i = free.findIndex((p) => p.pos === slot); return i < 0 ? null : free.splice(i, 1)[0] })
  const match = (p) => p && (!pos || p.pos === pos)
  const pool = squad.filter((p) => p.role !== 'Best seven' && match(p))
  const coaches = data.alasCoaches.filter((c) => c.group === group)
  const awards = data.alasAwards.filter((a) => a.group === group)
  const Jersey = ({ p, libero }) => (match(p)
    ? <button className={libero ? 'player libero' : 'player'} aria-haspopup="dialog" onClick={() => setPerson(p)}><span className="face"><img src={p.img} alt="" /><b>{p.jersey}</b></span><strong>{p.name}</strong><small>{p.pos}</small></button>
    : <span className="player empty" />)
  return (<div className="alas-page">
    <header className="alas-hero">
      <p className="eyebrow">National team</p>
      <h1>Alas Pilipinas</h1>
      <p>Women’s senior lineup and youth squads.</p>
      <div className="ages" role="group" aria-label="Age group">{GROUPS.map((g) => <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}</div>
    </header>
    <section className="arena">
      <div className="head-row"><h2>{group === 'Seniors' ? 'Projected best seven' : 'Projected key players'}</h2>
        <label>Position<select value={pos} onChange={(e) => setPos(e.target.value)}><option value="">All</option>{POSITIONS.map((o) => <option key={o}>{o}</option>)}</select></label></div>
      <div className="court-wrap">
        <div className="court"><p className="net" aria-hidden="true">Net</p>{court.slice(0, 6).map((p, i) => <Jersey key={i} p={p} />)}</div>
        {match(court[6]) && <div className="bench"><p>Libero</p><Jersey p={court[6]} libero /></div>}
      </div>
    </section>
    <section className="block">
      <h2>Rest of the pool</h2>
      <ul className="roster">{pool.map((p) => <li key={p.id}><button aria-haspopup="dialog" onClick={() => setPerson(p)}><b>{p.jersey}</b><span><strong>{p.name}</strong><small>{p.pos} · {p.team}</small></span><Icon name="eye" /></button></li>)}</ul>
      {!pool.length && <p>No players match this position.</p>}
    </section>
    <section className="block split-two">
      <div><h2>Coaching staff</h2>{!coaches.length && <p className="none">No coaching staff added yet.</p>}{coaches.map((c) => <article className="coach" key={c.id}><img src={c.img} alt="" /><div><small>{c.title}</small><h3>{c.name}</h3><p>{c.details}</p></div></article>)}</div>
      <div><h2>Honors</h2>{awards.length ? <ul className="honors">{awards.map((a) => <li key={a.id}><span><Icon name="star" size={22} /></span><div><h3>{a.award}</h3><p>{a.recipient} · {a.competition}</p></div><time>{a.year}</time></li>)}</ul> : <p>No awards listed yet.</p>}</div>
    </section>
    <PlayerPopup person={person} onClose={() => setPerson(null)} />
  </div>)
}
