import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/Store'
import { Section, Card, Grid, Table, lines, Back, Locked, useFilters } from '../components/ui'
import { playerRanks } from '../data/ranks'
import { PageHero, SlideTable, Podium } from '../components/Page'
import { Panel, Facts, Strip, History } from '../components/Profile'
import Icon from '../components/Icon'
import { STAT_KEYS } from '../data/seed'
const SHORT = { Setter: 'S', 'Outside Hitter': 'OH', Opposite: 'OPP', 'Middle Blocker': 'MB', Libero: 'L' }
export function Rankings() {
  const { data, user } = useStore()
  const sorted = [...data.players].sort((a, b) => b.rating - a.rating)
  const [list, bar] = useFilters(user ? sorted : sorted.slice(0, 20), [['league', 'League'], ['pos', 'Position']], 'name', 'Player name')
  const rating = (p) => (user ? <span className="score"><b>{p.rating}</b><i style={{ '--v': `${p.rating}%` }} /></span> : <Locked />)
  return (<div className="rank-page">
    <PageHero mark="RANKS" eyebrow={`As of ${new Date().toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })}`} title={user ? 'Player Power Ranking' : 'Player Power Ranking · Top 20'} text="Rank numbers follow the filters you choose." />
    <div className="page-body">
      {bar}
      <Podium items={list.filter((p) => p.rank <= 3).map((p) => ({ key: p.id, rank: p.rank, img: p.img, body: <><Link to={`/player/${p.id}`}>{p.name}</Link><small>{p.pos} · {p.team}</small><div className="big">{user ? p.rating : <Locked />}</div></> }))} />
      <SlideTable className="players" head={['Rank', 'Player', 'Position', 'Team', 'League', 'Age', 'Height', 'PR rating']} rows={list.map((p) => [<span className={`no n${p.rank}`}>{p.rank}</span>, <Link className="who-link" to={`/player/${p.id}`}><img src={p.img} alt="" /><b>{p.name}</b></Link>, SHORT[p.pos] || p.pos, p.team, p.league, Math.floor((Date.now() - new Date(p.birthdate)) / 31557600000) || '—', p.height, rating(p)])} />
      {!user && <p><Link className="btn" to="/signin"><Icon name="login" />Sign in to see all rankings</Link></p>}
    </div>
  </div>)
}

function Gallery({ photos, name }) {
  const [at, setAt] = useState(0)
  return (<div className="gallery"><img className="main" src={photos[at]} alt={`${name}, photo ${at + 1} of ${photos.length}`} />
    {photos.length > 1 && <div className="thumbs">{photos.map((src, i) => <button key={i} className={i === at ? 'on' : ''} aria-label={`Show photo ${i + 1}`} onClick={() => setAt(i)}><img src={src} alt="" /></button>)}</div>}</div>)
}
function Statistics({ text }) {
  const records = lines(text)
  const [picked, setLeague] = useState('')
  const [pickedConference, setConference] = useState('')
  const leagues = [...new Set(records.map((r) => r[0]))]
  const league = leagues.includes(picked) ? picked : leagues[0]
  const conferences = records.filter((r) => r[0] === league).map((r) => r[1])
  const conference = conferences.includes(pickedConference) ? pickedConference : conferences[0]
  const record = records.find((r) => r[0] === league && r[1] === conference)
  if (!record) return <p>No statistics yet.</p>
  return (<>
    <div className="toolbar">
      <label>League name<select value={league} onChange={(e) => setLeague(e.target.value)}>{leagues.map((o) => <option key={o}>{o}</option>)}</select></label>
      <label>Conference name<select value={conference} onChange={(e) => setConference(e.target.value)}>{conferences.map((o) => <option key={o}>{o}</option>)}</select></label>
    </div>
    <div className="stats">{STAT_KEYS.map((k, i) => <div key={k}><b>{record[i + 2] ?? '—'}</b><span>{k}</span></div>)}</div>
  </>)
}
export function Player() {
  const { data, user } = useStore()
  const { id } = useParams()
  const all = [...data.players].sort((a, b) => b.rating - a.rating)
  const p = all.find((x) => String(x.id) === id)
  if (!p || (!user && all.indexOf(p) >= 20)) return <Section title="Player not available" sub="Sign in to view players outside the top 20." />
  const born = new Date(p.birthdate)
  const age = Number.isNaN(born.getTime()) ? '—' : Math.floor((Date.now() - born) / 31557600000)
  const hidden = (value) => (user ? value : <Locked />)
  const latest = lines(p.stats)[0] || []
  const awards = lines(p.awards)
  return (<div className="profile-page">
    <header className="player-hero">
      <span className="watermark" aria-hidden="true">{p.jersey}</span>
      <Back to="/rankings">Back to Player Rankings</Back>
      <div className="player-head">
        <Gallery key={p.id} photos={[p.img, p.img2, p.img3, p.img4].filter(Boolean)} name={p.name} />
        <div>
          <p className="eyebrow">No. {p.jersey} · {p.pos}</p>
          <h1>{p.name}</h1>
          <p>{p.team} · {p.league}</p>
          {((p.availability && p.availability !== 'Active') || p.held) && <p className="held">{p.availability && p.availability !== 'Active' ? `${p.availability}. ` : ''}{p.held ? `Rating uses ${p.held}, the last conference properly played.` : 'Not penalised for missed matches.'}</p>}
          <p className="row-title">Rankings</p>
          <Strip items={playerRanks(p, data.players)} />
          <p className="row-title">Profile</p>
          <Strip items={[['PR rating', hidden(p.rating)], ['Age', age], ['Height', p.height], ['Spike reach', p.spike]]} />
          <p className="note">{latest[1] ? `Latest: ${latest[0]} ${latest[1]} · ${latest[4]} points in ${latest[2]} matches` : 'No statistics yet'} · {awards.length} career awards</p>
        </div>
      </div>
    </header>
    <div className="dossier">
      <aside>
        <Panel title="Player file"><Facts rows={[['Nickname', p.nickname], ['Birthdate', p.birthdate], ['Team', p.team], ['League', p.league], ['Height', p.height], ['Spike reach', p.spike], ['Block reach', p.block]]} /></Panel>
        <Panel title="Rating breakdown" dark><Facts rows={[['Match statistics', hidden(p.matchScore)], ['Team impact', hidden(p.teamImpact)], ['Competition level', hidden(p.competition)], ['PR rating', hidden(p.rating)]]} /></Panel>
      </aside>
      <div>
        <Panel title="Biography"><p className="pre">{p.bio}</p></Panel>
        <Panel title="Season statistics"><Statistics key={p.id} text={p.stats} /></Panel>
        <Panel title="Career history"><History items={lines(p.career).map(([club, years, a = '']) => [years, club, a.split(';')])} /></Panel>
        <Panel title="Awards"><Grid>{awards.map(([a, l, y]) => <Card key={a + y} tag={l} title={a}><p>{y}</p></Card>)}</Grid></Panel>
      </div>
    </div>
  </div>)
}
