import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/Store'
import { Section, Card, Grid, Table, lines, Back, useFilters } from '../components/ui'
import { teamRanks } from '../data/ranks'
import { PageHero, SlideTable, Podium } from '../components/Page'
import { Panel, Facts, Strip, History } from '../components/Profile'
import Icon from '../components/Icon'
import PlayerPopup from '../components/PlayerPopup'
export function Teams() {
  const { data } = useStore()
  const sorted = [...data.teams].sort((a, b) => b.power - a.power)
  const [list, bar] = useFilters(sorted, [['league', 'League'], ['division', 'Division']], 'name', 'Team name')
  return (<div className="rank-page">
    <PageHero mark="CLUBS" eyebrow="Off season" title="Team Power Ranking" text="Rank numbers follow the league and division you choose." />
    <div className="page-body">
      {bar}
      <Podium items={list.filter((t) => t.rank <= 3).map((t) => ({ key: t.id, rank: t.rank, img: t.logo, body: <><Link to={`/team/${t.id}`}>{t.name}</Link><small>{t.league} · {t.status}</small><div className="big">{t.power}</div></> }))} />
      <SlideTable className="teams" head={['Rank', 'Team', 'League', 'Division', 'League strength', 'Roster', 'Legacy', 'Ceiling', 'Status', 'Rating']} rows={list.map((t) => [<span className={`no n${t.rank}`}>{t.rank}</span>, <Link className="who-link" to={`/team/${t.id}`}><img src={t.logo} alt="" /><b>{t.name}</b></Link>, t.league, t.division, t.strength, t.roster, t.legacy, t.ceiling, <span className={t.status === 'Contender' ? 'tag' : 'tag rise'}>{t.status}</span>, <span className="score"><b>{t.power}</b><i style={{ '--v': `${t.power}%` }} /></span>])} />
    </div>
  </div>)
}
export function Team() {
  const { data } = useStore()
  const { id } = useParams()
  const t = data.teams.find((x) => String(x.id) === id)
  const seasons = data.seasons.map((x) => x.name).sort().reverse()
  const [season, setSeason] = useState(() => data.lineup.map((l) => l.season).sort().pop() || seasons[0])
  const order = data.leagues.flatMap((l) => l.conferences.split('\n'))
  const [picked, setPicked] = useState('')
  const [person, setPerson] = useState(null)
  if (!t) return <Section title="Team not found" />
  const mine = data.lineup.filter((l) => l.team === t.name)
  const conferences = [...new Set(mine.map((l) => l.conference))].sort((a, b) => order.indexOf(a) - order.indexOf(b))
  const conference = conferences.includes(picked) ? picked : conferences[0]
  const list = mine.filter((l) => l.season === season && l.conference === conference)
  const select = (label, value, set, options) => <label>{label}<select value={value} onChange={(e) => set(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select></label>
  const current = mine.filter((l) => l.season === season && l.conference === conferences[0])
  const awards = lines(t.awards)
  const next = data.matches.find((m) => !m.score && (m.teamA === t.name || m.teamB === t.name))
  return (<div className="profile-page">
    <header className="team-hero">
      <Back to="/teams">Back to Team Ranking</Back>
      <img className="cover" src={t.img} alt={`${t.name} team photo`} />
      <div className="team-plate">
        <div className="team-title"><img src={t.logo} alt={`${t.name} logo`} /><div><p className="eyebrow">{t.league} · {t.division}</p><h1>{t.name}</h1><p>{t.owner} · Home: {t.venue} · Joined {t.year}</p></div></div>
        <p className="row-title">Rankings</p>
        <Strip items={teamRanks(t, data.teams)} />
        <p className="row-title">This season</p>
        <Strip items={[['Power rating', t.power], ['Roster strength', t.roster], ['Players', current.length], ['Awards listed', awards.length], ['Status', t.status]]} />
        <p className="note">Head coach: {t.coach} · Projected ceiling: {t.ceiling} · {next ? `Next match: ${next.date} vs ${next.teamA === t.name ? next.teamB : next.teamA}` : 'No match scheduled'}</p>
      </div>
    </header>
    <div className="dossier">
      <aside>
        <Panel title="Club file"><Facts rows={[['League', t.league], ['Division', t.division], ['Year joined', t.year], ['Owner or school', t.owner], ['Manager', t.manager], ['Home venue', t.venue]]} /></Panel>
        <Panel title="Coaching staff" dark><Facts rows={[['Head coach', t.coach], ['Assistant coaches', t.assistant], ['Trainer', t.trainer]]} /></Panel>
        <Panel title="Ranking"><Facts rows={[['League strength', t.strength], ['Roster strength', t.roster], ['Legacy points', t.legacy], ['Projected ceiling', t.ceiling], ['Power rating', t.power]]} /></Panel>
      </aside>
      <div>
        <Panel title="Lineup"><div className="toolbar">{select('Season', season, setSeason, seasons)}{select('League / conference', conference || '', setPicked, conferences)}</div>
          <h3>Best seven</h3>
          <Grid className="lineup">{list.filter((l) => l.role === 'Best seven').map((l) => <button className="pick" key={l.id} aria-haspopup="dialog" onClick={() => setPerson({ ...l, name: l.player })}><Card img={l.img} tag={l.pos} title={l.player} to="Quick view"><p>No. {l.jersey}</p></Card></button>)}</Grid>
          <h3>Rest of the lineup</h3><Table head={['Player', 'Position']} rows={list.filter((l) => l.role !== 'Best seven').map((l) => [<button className="name-btn" aria-haspopup="dialog" onClick={() => setPerson({ ...l, name: l.player })}>{l.player}<Icon name="eye" size={15} /></button>, l.pos])} /></Panel>
        <PlayerPopup person={person} onClose={() => setPerson(null)} />
        <Panel title="Team history"><History items={lines(t.history).map(([y, a = '']) => [y, 'Season highlights', a.split(';')])} /></Panel>
        <Panel title="Awards"><Grid>{awards.map(([a, l, y]) => <Card key={a + y} tag={l} title={a}><p>{y}</p></Card>)}</Grid></Panel>
      </div>
    </div>
  </div>)
}
