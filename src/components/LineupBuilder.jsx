import { useEffect, useState } from 'react'
import { useStore } from '../context/Store'
import { POSITIONS } from '../data/seed'
import Sheet from './Sheet'
import Icon from './Icon'
const SEVEN = ['Setter', 'Outside Hitter', 'Outside Hitter', 'Opposite', 'Middle Blocker', 'Middle Blocker', 'Libero']
const empty = () => [...SEVEN.map((pos) => ['', pos, '', 'Best seven']), ...Array.from({ length: 5 }, () => ['', '', '', 'Rest of lineup'])]
export default function LineupBuilder() {
  const { data, replaceWhere } = useStore()
  const [team, setTeam] = useState(data.teams[0]?.name || '')
  const SEASONS = data.seasons.map((x) => x.name).sort().reverse()
  const [season, setSeason] = useState(SEASONS[0])
  const league = data.teams.find((t) => t.name === team)?.league
  const found = data.leagues.find((l) => l.name === league)?.conferences?.split('\n').map((c) => c.trim()).filter(Boolean)
  const options = found?.length ? found : [league]
  const [picked, setPicked] = useState('')
  const conference = options.includes(picked) ? picked : options[0]
  const same = (x) => x.team === team && x.season === season && x.conference === conference
  const load = (s = season, c = conference) => data.lineup.filter((x) => x.team === team && x.season === s && x.conference === c).map((x) => [x.player, x.pos, String(x.jersey), x.role])
  const [rows, setRows] = useState([])
  const [message, setMessage] = useState('')
  useEffect(() => { const found = load(); setRows(found.length ? found : empty()); setMessage('') }, [team, season, conference])
  const squad = data.players.filter((p) => p.team === team)
  // choosing a known player fills in position and jersey number
  const change = (next) => { setMessage(''); setRows(next.map((row, i) => { if (row[0] === rows[i]?.[0]) return row; const p = data.players.find((x) => x.name === row[0]); return p ? [row[0], row[1] || p.pos, String(p.jersey), row[3]] : row })) }
  const fromSquad = () => { const free = [...squad]; const pick = (pos) => { const i = free.findIndex((p) => p.pos === pos); return free.splice(i < 0 ? 0 : i, 1)[0] }
    const seven = SEVEN.map((pos) => [pick(pos), 'Best seven']); const rest = free.slice(0, 5).map((p) => [p, 'Rest of lineup'])
    setRows([...seven, ...rest].filter(([p]) => p).map(([p, role]) => [p.name, p.pos, String(p.jersey), role])) }
  const copy = (value) => { if (!value) return; const [s, c] = value.split('/'); setRows(load(s, c)); setMessage('Copied. Press Save lineup to keep it.') }
  const submit = () => {
    const items = rows.filter((r) => r[0]?.trim()).map((r) => ({ team, season, conference, player: r[0].trim(), pos: r[1], jersey: r[2], role: r[3] || 'Rest of lineup', img: data.players.find((p) => p.name === r[0])?.img || '/images/player1.svg' }))
    replaceWhere('lineup', same, items)
    setMessage(`Saved ${items.length} players for ${team}, ${season} ${conference}.`)
  }
  const starters = rows.filter((r) => r[0] && r[3] === 'Best seven').length
  const select = (label, value, set, list) => <label>{label}<select value={value} onChange={(e) => set(e.target.value)}>{list.map((o) => <option key={o}>{o}</option>)}</select></label>
  return (<div>
    <div className="admin-fields">{select('1. Team', team, setTeam, data.teams.map((t) => t.name))}{select('2. Season', season, setSeason, SEASONS)}{select('3. League / conference', conference || '', setPicked, options)}
      <label>Copy from<select value="" onChange={(e) => copy(e.target.value)}><option value="">Another season or conference</option>{SEASONS.flatMap((s) => options.map((c) => <option key={s + c} value={`${s}/${c}`}>{s} · {c}</option>))}</select></label></div>
    <p className="help">4. Type or pick each player. Position and jersey fill in automatically. <b>{starters} of 7</b> starters filled.</p>
    <Sheet id="lineup" rows={rows} onChange={change} columns={[{ label: 'Player', suggest: [...squad, ...data.players.filter((p) => p.team !== team)].map((p) => p.name) }, { label: 'Position', options: POSITIONS }, { label: 'Jersey no.' }, { label: 'Group', options: ['Best seven', 'Rest of lineup'] }]} />
    <div className="admin-actions"><button className="btn" onClick={submit}><Icon name="check" />Save lineup</button><button type="button" className="ghost" onClick={fromSquad}><Icon name="team" />Fill from team’s players</button><button type="button" className="ghost" onClick={() => setRows(empty())}>Clear</button></div>
    {message && <p className="notice" role="status">{message}</p>}
  </div>)
}
