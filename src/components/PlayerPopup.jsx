import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/Store'
import { lines } from './ui'
import { Strip } from './Profile'
import { playerRanks } from '../data/ranks'
import Icon from './Icon'
// person: { name, pos, team, jersey, img }. Details come from the player record with the same name.
export default function PlayerPopup({ person, onClose }) {
  const ref = useRef()
  const { data } = useStore()
  useEffect(() => { if (person) ref.current.showModal() }, [person])
  if (!person) return null
  const all = [...data.players].sort((a, b) => b.rating - a.rating)
  const p = all.find((x) => x.name === person.name)
  const born = p && new Date(p.birthdate)
  const latest = p ? lines(p.stats)[0] : null
  return (
    <dialog className="popup" ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()} aria-labelledby="popup-name">
      <div className="popup-top">
        <img src={p?.img || person.img} alt="" />
        <div><p className="eyebrow">No. {person.jersey} · {person.pos}</p><h2 id="popup-name">{person.name}</h2><p>{person.team}</p></div>
        <button className="round" aria-label="Close" onClick={() => ref.current.close()}><Icon name="close" /></button>
      </div>
      {p ? (<>
        <Strip items={playerRanks(p, data.players)} />
        <Strip items={[['PR rating', p.rating], ['Age', Math.floor((Date.now() - born) / 31557600000) || '—'], ['Height', p.height], ['Spike reach', p.spike]]} />
        {latest && <p className="popup-note">Latest: {latest[0]} {latest[1]} · {latest[4]} points in {latest[2]} matches</p>}
        <Link className="btn" to={`/player/${p.id}`}><Icon name="external" />Open full player profile</Link>
      </>) : <p className="popup-note">A full profile has not been added for this player yet.</p>}
    </dialog>
  )
}
