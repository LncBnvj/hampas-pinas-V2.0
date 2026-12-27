import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/Store'
import { SEED, POSITIONS, STAT_KEYS } from '../data/seed'
import { scorePlayer, scoreTeam, fillStats, AVAILABILITY, POSITION_WEIGHTS, SKILLS, SKILL_NAMES, benchmark, CEILINGS, CONTENDER_FROM } from '../data/rating'
import { Section } from '../components/ui'
import Icon from '../components/Icon'
import Sheet from '../components/Sheet'
import LineupBuilder from '../components/LineupBuilder'

const TABS = [['news', 'News and features', 'news'], ['players', 'Players', 'user'], ['teams', 'Teams', 'team'], ['lineup', 'Team lineups', 'trophy'], ['alas', 'Alas roster', 'flag'], ['alasCoaches', 'Alas coaches', 'team'], ['alasAwards', 'Alas awards', 'star'], ['watchlist', 'Watchlist', 'eye'], ['transfers', 'Transfers', 'swap'], ['matches', 'Matches', 'calendar'], ['leagues', 'Leagues', 'trophy'], ['seasons', 'Seasons', 'clock'], ['calendar', 'National calendar', 'calendar'], ['announcements', 'Announcements', 'info'], ['categories', 'Story categories', 'star'], ['requests', 'Requests', 'send']]
const GROUPS = [['Inbox', ['requests']], ['People and clubs', ['players', 'teams', 'lineup']], ['National team', ['alas', 'alasCoaches', 'alasAwards', 'calendar']], ['Competitions', ['matches', 'transfers', 'leagues', 'seasons']], ['Content', ['news', 'categories', 'watchlist', 'announcements']]]
const HELP = { categories: 'Add a category here, then choose it when you write a story. Its colour is used for the label.', players: 'New players appear at the top. Ratings are calculated from statistics.', teams: 'Power rating and ceiling are calculated from the roster, legacy points and league.', lineup: 'Choose a team, season and conference, then fill the table.', requests: 'Check the proof, then verify or reject. An email draft opens for the sender.', leagues: 'League strength and matches per conference drive the ratings.' }
const OPTIONS = { pos: POSITIONS, division: ['Women', 'Men'], availability: AVAILABILITY, group: ['Seniors', 'U21', 'U18', 'U16'] }
const CATEGORIES = { watchlist: ['National prospect', 'Underrated', 'Rising star', 'Elite player', 'Rising team'], news: ['Analysis', 'Roster Moves','Interview', 'Grassroots', 'National team', 'Match recap', 'Scouting report'] }
// worked out by the formulas, so never typed in
const AUTO = { players: ['move', 'rating', 'matchScore', 'teamImpact', 'competition'], teams: ['roster', 'strength', 'power', 'ceiling', 'status'] }
const COLUMNS = { players: ['name', 'team', 'pos', 'rating'], teams: ['name', 'league', 'power', 'ceiling'], watchlist: ['name', 'category', 'league'], transfers: ['player', 'from', 'to', 'status'], requests: ['type', 'subject', 'email', 'details', 'status'] }
const FILTERS = { players: ['team', 'pos'], teams: ['league', 'division'], watchlist: ['category', 'league'], transfers: ['status', 'league'], requests: ['type', 'status'], news: ['category', 'league'], alas: ['group', 'pos'] }
// fields that are edited as tables instead of typed with separators
const TABLES = {
  stats: ['Season statistics', ['League', 'Conference', ...STAT_KEYS]],
  career: ['Career history', ['Club or school', 'Years', 'Achievements (separate with ;)']],
  history: ['Team history', ['Year', 'Achievements (separate with ;)']],
  awards: ['Awards', ['Award', 'League', 'Year']],
}
const LABELS = { img: 'Photo', img2: 'Photo 2', img3: 'Photo 3', img4: 'Photo 4', logo: 'Logo', thumbnail: 'Video picture', pos: 'Position', bio: 'Biography', matchScore: 'Match statistics score', teamImpact: 'Team impact score', competition: 'Competition level score', teamA: 'Team A', teamB: 'Team B', video: 'YouTube link', website: 'Official page link', spike: 'Spike reach', block: 'Block reach', jersey: 'Jersey no.', legacy: 'Legacy points (last finish, 0 to 100)', roster: 'Roster strength', rating: 'PR rating', power: 'Power rating', strength: 'League strength (0 to 100)', matches: 'Matches in a full conference', played: 'Matches played this conference', conferences: 'Conference names, one per line' }
const label = (k) => LABELS[k] || k[0].toUpperCase() + k.slice(1)
const LONG = ['bio', 'body', 'summary', 'details', 'conferences', 'about']
const IMG = ['img', 'img2', 'img3', 'img4', 'logo', 'thumbnail']
// columns offered in bulk add
const BULK = { players: ['name', 'team', 'league', 'pos', 'jersey', 'birthdate', 'height', 'spike', 'block'], teams: ['name', 'league', 'division', 'coach', 'venue', 'legacy'], leagues: ['name', 'level', 'strength', 'matches'], seasons: ['name'], transfers: ['player', 'pos', 'from', 'to', 'league', 'status', 'date'], matches: ['date', 'league', 'teamA', 'teamB', 'venue', 'score', 'video'], alas: ['name', 'group', 'pos', 'jersey', 'team', 'role'], watchlist: ['name', 'category', 'league', 'summary'], news: ['title', 'category', 'league', 'date', 'summary'], calendar: ['title', 'date', 'venue', 'website'], alasAwards: ['award', 'group', 'competition', 'year', 'recipient'] }

const toRows = (text = '', n) => (text ? String(text).split('\n').map((l) => l.split('|').map((c, i, all) => c.replace(i ? /^ / : /^$/, '').replace(i < all.length - 1 ? / $/ : /^$/, ''))) : []).map((r) => Array.from({ length: n }, (_, i) => r[i] ?? ''))
const toText = (rows) => rows.map((r) => r.map((c) => String(c ?? '').replace(/[|\n]/g, ' ')).join(' | ')).join('\n')

export default function Admin() {
  const { data, user, save, addMany, move, remove, uploadImage, restore } = useStore()
  const [tab, setTab] = useState('players')
  const [item, setItem] = useState(null)
  const [bulk, setBulk] = useState(null)
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState({})
  const [part, setPart] = useState(0)
  if (user?.role !== 'admin') return <Section title="Admins only" sub="Sign in with the demo admin account." />
  const title = TABS.find((t) => t[0] === tab)[1]
  const fieldsOf = (key) => Object.keys(SEED[key][0]).filter((k) => k !== 'id' && !AUTO[key]?.includes(k))
  const fields = fieldsOf(tab)
  const leagueNames = data.leagues.map((l) => l.name)
  const options = (k, key = tab) => {
    if (k === 'status') return key === 'transfers' ? ['Rumored', 'Pending', 'Confirmed'] : key === 'requests' ? ['Under review', 'Verified', 'Rejected'] : null
    if (k === 'role') return key === 'alas' ? ['Best seven', 'Pool'] : null
    if (k === 'category') return key === 'news' ? categoryNames(data) : CATEGORIES[key]
    if (k === 'league') return leagueNames
    if (k === 'team' && key === 'players') return [...data.teams.map((t) => t.name), 'Free agent']
    return OPTIONS[k]
  }
  const teamNames = data.teams.map((t) => t.name)
  const suggest = (k) => (['team', 'from', 'to', 'teamA', 'teamB'].includes(k) && tab !== 'teams' ? teamNames : ['player', 'recipient'].includes(k) ? data.players.map((p) => p.name) : null)
  const blank = (key = tab) => Object.fromEntries(fieldsOf(key).map((k) => [k, k in TABLES ? '' : options(k, key)?.[0] ?? '']))
  const open = (value) => { setPart(0); setItem(value.id ? { ...blank(), ...value } : value); setBulk(null); setNotice(''); window.scrollTo({ top: 0 }) }
  const go = (k) => { setTab(k); setItem(null); setBulk(null); setQuery(''); setNotice(''); setFilter({}) }
  const set = (k, v) => setItem((x) => ({ ...x, [k]: v }))
  const upload = async (k, file) => { if (!file) return; setNotice('Uploading picture…'); try { set(k, await uploadImage(file)); setNotice('Picture added. Press Save to keep it.') } catch (problem) { setNotice(`Picture not added: ${problem.message}`) } }
  const playerNamed = (name) => data.players.find((p) => p.name.trim().toLowerCase() === String(name || '').trim().toLowerCase())
  const downloadBackup = () => { const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })), download: `hampas-backup-${new Date().toISOString().slice(0, 10)}.json` }); link.click(); URL.revokeObjectURL(link.href) }
  const clearSamples = () => { if (!confirm('Delete ALL players, teams, stories and other content (leagues and seasons stay)? Download a backup first.')) return; restore(Object.fromEntries(Object.keys(SEED).filter((k) => !['leagues', 'seasons', 'categories', 'requests'].includes(k)).map((k) => [k, []]))); setNotice('Content cleared.') }
  const readBackup = async (file) => { if (!file || !confirm('Replace the site content with this backup?')) return; try { restore(JSON.parse(await file.text())); setNotice('Backup restored.') } catch { setNotice('That file is not a Hampas Pinas backup.') } }
  const clean = (x) => ({ ...x, ...Object.fromEntries(fields.filter((k) => k in TABLES).map((k) => [k, toText(toRows(x[k], TABLES[k][1].length).filter((r) => r.some((c) => c.trim())).map((r) => (k === 'stats' ? fillStats(r) : r)))])) })
  const submit = (e) => { e.preventDefault(); if (!String(item[fields[0]] ?? '').trim()) { setPart(0); return setNotice(`Please fill in ${label(fields[0])} first.`) } save(tab, clean(item)); setNotice(`${item.id ? 'Changes saved' : 'Added'} to ${title}.`); setItem(null) }
  const decide = (request, status) => {
    save('requests', { ...request, status })
    if (!request.email) return setNotice(`Marked ${status.toLowerCase()}. This request has no email address.`)
    const body = `Hello,\n\nYour ${request.type.toLowerCase()} about ${request.subject} was ${status.toLowerCase()} by Hampas Pinas.\n\nThank you for helping us.`
    window.location.href = `mailto:${request.email}?subject=${encodeURIComponent(`Your Hampas Pinas request: ${status}`)}&body=${encodeURIComponent(body)}`
    setNotice(`Marked ${status.toLowerCase()}. Send the email that opened to tell ${request.email}.`)
  }
  const bulkFields = BULK[tab]
  const saveBulk = () => {
    const filled = bulk.filter((r) => r[0]?.trim())
    const items = filled.map((r) => { const x = { ...blank(), ...(fields.includes('img') ? { img: '/images/player1.svg' } : {}), ...(tab === 'teams' ? { logo: '/images/team1.svg', img: '/images/team2.svg' } : {}) }
      bulkFields.forEach((k, i) => { if (r[i]?.trim()) x[k] = r[i].trim() }); return x })
    if (!items.length) return setNotice('Fill in at least the first column of one row.')
    addMany(tab, items); setBulk(null); setNotice(`Added ${items.length} to ${title}.`)
  }
  const control = (k) => {
    const same = k === 'img' && ['alas', 'transfers', 'watchlist'].includes(tab) && playerNamed(item.name ?? item.player)
    if (same) return <span className="preview"><img src={same.img} alt="" />Uses {same.name}’s photo from Players. Change it there.</span>
    if (IMG.includes(k)) return <><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(k, e.target.files[0])} />{item[k] && <span className="preview"><img src={item[k]} alt="" /><button type="button" className="ghost" onClick={() => set(k, '')}>Remove picture</button></span>}</>
    if (k === 'color') return <input type="color" value={item[k] || '#ffc700'} onChange={(e) => set(k, e.target.value)} />
    if (options(k)) return <select value={item[k]} onChange={(e) => set(k, e.target.value)}>{[...new Set([...options(k), item[k]].filter(Boolean))].map((o) => <option key={o}>{o}</option>)}</select>
    if (LONG.includes(k)) return <textarea rows="4" value={item[k]} onChange={(e) => set(k, e.target.value)} />
    return <><input list={suggest(k) ? `s-${k}` : undefined} value={item[k]} onChange={(e) => set(k, e.target.value)} />{suggest(k) && <datalist id={`s-${k}`}>{suggest(k).map((o) => <option key={o} value={o} />)}</datalist>}</>
  }
  const group = (heading, keys) => keys.length > 0 && <fieldset key={heading}><legend>{heading}</legend><div className="admin-fields">{keys.map((k) => <label key={k} className={LONG.includes(k) ? 'wide' : ''}>{label(k)}{control(k)}</label>)}</div></fieldset>
  const columns = COLUMNS[tab] || fields.slice(0, 2)
  const filters = FILTERS[tab] || []
  const rows = data[tab].filter((x) => filters.every((k) => !filter[k] || String(x[k]) === filter[k]) && columns.concat(fields[0]).map((k) => x[k]).join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const auto = item && tab === 'players' ? scorePlayer(clean(item), data.teams, data.leagues) : item && tab === 'teams' ? scoreTeam(item, data.players, data.leagues) : null
  const pending = data.requests.filter((r) => r.status === 'Under review').length
  const sheet = (k) => <fieldset key={k}><legend>{TABLES[k][0]}</legend>
    {k === 'stats' && <p className="help">The first row is the latest conference. Points (kills + blocks + aces) and points per set fill in automatically.</p>}
    <Sheet id={k} rows={toRows(item[k], TABLES[k][1].length)} onChange={(next) => set(k, toText(k === 'stats' ? next.map((r) => (r.some((c) => c) ? fillStats(r) : r)) : next))} columns={TABLES[k][1].map((c) => ({ label: c, options: c === 'League' && k === 'stats' ? leagueNames : null, calc: k === 'stats' && c === 'Points' ? (r) => fillStats(r)[4] : k === 'stats' && c === 'Points per set' ? (r) => fillStats(r)[13] : undefined }))} /></fieldset>
  const details = item && group('Details', fields.filter((k) => !(k in TABLES) && !IMG.includes(k)))
  const pictures = item && group('Pictures', fields.filter((k) => IMG.includes(k)))
  const rating = auto && tab === 'players' && <div key="rating">
    <div className="scores"><p><b>{auto.matchScore}</b>Match statistics<small>Half of the rating. See the breakdown below.</small></p><p><b>{auto.teamImpact}</b>Team impact<small>70% team legacy points, 30% matches played: {auto.matchesPlayed} of {auto.fullMatches}. Set the team’s matches under Teams.</small></p><p><b>{auto.competition}</b>Competition level<small>The league’s strength, set under Leagues.</small></p><p className="total"><b>{auto.rating}</b>PR rating<small>50% + 30% + 20% of the three scores.</small></p></div>
    {auto.held && <p className="notice">Missed most of the latest conference, so match statistics come from {auto.held}.</p>}
    <h4>How match statistics is computed for a {item.pos}</h4>
    <div className="sheet-scroll"><table className="explain"><thead><tr><th>Skill</th><th>This player</th><th>Elite mark</th><th>Skill score</th><th>Weight</th><th>Adds</th></tr></thead>
      <tbody>{auto.breakdown.map((x) => <tr key={x.key}><td>{x.name}</td><td>{x.value}</td><td>{x.target}</td><td>{x.score}</td><td>{x.weight}%</td><td><b>{x.points.toFixed(1)}</b></td></tr>)}</tbody></table></div>
    <p className="help">Skill score = this player ÷ elite mark × 100, capped at 100. Match statistics = the sum of the “Adds” column.</p>
    <details><summary>Weights and elite marks for every position</summary>
      <div className="sheet-scroll"><table className="explain"><thead><tr><th>Skill</th>{Object.keys(POSITION_WEIGHTS).map((p) => <th key={p}>{p}</th>)}</tr></thead>
        <tbody>{SKILLS.map((k) => <tr key={k}><td>{SKILL_NAMES[k]}</td>{Object.entries(POSITION_WEIGHTS).map(([p, w]) => <td key={p}>{w[k] ? <><b>{w[k]}%</b> · {k === 'errors' ? '0 = 100' : benchmark(k, p)}</> : '—'}</td>)}</tr>)}</tbody></table></div>
      <p className="help">Each cell shows the weight, then the elite mark. A libero cannot attack above the net, block or (under FIVB rules) serve, so those carry no weight.</p></details>
  </div>
  const squad = auto && tab === 'teams' ? data.players.filter((p) => p.team === item.name).sort((a, b) => b.rating - a.rating) : []
  const middle = squad.slice(Math.max(0, Math.floor(squad.length / 2) - 2), Math.floor(squad.length / 2) + 3)
  const ranking = auto && tab === 'teams' && <div key="ranking">
    <div className="scores"><p><b>{auto.roster}</b>Roster strength<small>Average PR rating of the best 12 players.</small></p><p><b>{auto.strength}</b>League strength<small>{item.league}. Change it under Leagues.</small></p><p className="total"><b>{auto.power}</b>Power rating<small>50% roster, 30% legacy points, 20% league strength.</small></p><p><b>{auto.ceiling}</b>Projected ceiling<small>{CEILINGS.map(([from, name], i) => `${name}: ${i ? `${from} to under ${CEILINGS[i - 1][0]}` : `${from} and up`}`).join(' · ')}</small></p><p><b>{auto.status}</b>Status<small>Contender from {CONTENDER_FROM}.</small></p></div>
    <h4>Inside the roster ({squad.length} players)</h4>
    <div className="tiers">{[['Top 5', squad.slice(0, 5)], ['Middle 5', middle], ['Lowest 5', squad.slice(-5).reverse()]].map(([name, list]) => <div key={name}><h5>{name}</h5><ol>{list.map((p) => <li key={p.id}><span>{p.name}<small>{p.pos}{p.availability && p.availability !== 'Active' ? ` · ${p.availability}` : ''}</small></span><b>{p.rating}</b></li>)}</ol></div>)}</div>
  </div>
  const tables = fields.filter((k) => k in TABLES)
  const parts = !item ? [] : tab === 'players' ? [['Profile', details], ['Statistics', sheet('stats')], ['Rating', rating], ['History and awards', [sheet('career'), sheet('awards')]], ['Photos', pictures]]
    : tab === 'teams' ? [['Profile', details], ['Ranking', ranking], ['History and awards', tables.map(sheet)], ['Photos', pictures]]
    : [['Details', [details, ...tables.map(sheet), pictures]]]
  return (<div className="admin">
    <aside>
      <h1>Admin</h1>
      <Link className="stats-link" to="/admin/analytics"><Icon name="chart" size={16} />Analytics</Link>
      <nav aria-label="Admin sections">{GROUPS.map(([heading, keys]) => <div key={heading}><h2>{heading}</h2>{TABS.filter(([k]) => keys.includes(k)).map(([k, t, icon]) => <button key={k} aria-current={k === tab ? 'page' : undefined} onClick={() => go(k)}><Icon name={icon} size={16} /><span>{t}</span><b>{k === 'requests' ? pending : data[k].length}</b></button>)}</div>)}</nav>
    </aside>
    <div className="admin-main">
      <div className="quick">{[['players', 'Add player', 'user'], ['news', 'Add story', 'news'], ['transfers', 'Add transfer', 'swap'], ['lineup', 'Set a lineup', 'trophy']].map(([k, t, icon]) => <button key={k} onClick={() => { go(k); setPart(0); if (k !== 'lineup') setItem(blank(k)) }}><Icon name={icon} size={22} />{t}</button>)}</div>
      <div className="admin-head"><div><h2>{title}</h2><p>{HELP[tab] || 'Add, edit and reorder records. New entries appear at the top.'}</p></div>
        {tab !== 'lineup' && !item && !bulk && <div><button className="btn" onClick={() => open(blank())}><Icon name="plus" />Add new</button>{bulkFields && <button className="ghost" onClick={() => { setBulk(Array.from({ length: 5 }, () => bulkFields.map(() => ''))); setNotice('') }}><Icon name="file" />Bulk add</button>}</div>}</div>
      <div className="backup"><span><Icon name="shield" size={16} />Saved to your Supabase database.</span>
        <button className="ghost" onClick={downloadBackup}><Icon name="file" size={14} />Download backup</button>
        <label className="ghost"><Icon name="plus" size={14} />Restore backup<input type="file" accept="application/json" onChange={(e) => { readBackup(e.target.files[0]); e.target.value = '' }} /></label>
        <button className="ghost danger" onClick={clearSamples}><Icon name="trash" size={14} />Clear all content</button></div>
      {notice && <p className="notice" role="status">{notice}</p>}
      {tab === 'lineup' && <div className="card"><LineupBuilder /></div>}
      {bulk && <div className="card"><h3>Bulk add to {title}</h3><p className="help">One row per record. You can copy cells from Excel or Google Sheets and paste them into the first box. Columns left empty, shown as —, get a default value you can edit later.</p>
        <Sheet id="bulk" rows={bulk} onChange={setBulk} columns={bulkFields.map((k) => ({ label: label(k), options: options(k), suggest: suggest(k) }))} />
        <div className="admin-actions"><button className="btn" onClick={saveBulk}><Icon name="check" />Add {bulk.filter((r) => r[0]?.trim()).length} records</button><button className="ghost" onClick={() => setBulk(null)}>Cancel</button></div></div>}
      {item && <form className="editor" noValidate onSubmit={submit}>
        <header className="editor-top">
          <div><small>{item.id ? 'Editing' : 'New entry'} · {title}</small><h3>{item[fields[0]] || 'Untitled'}</h3></div>
          <div className="admin-actions"><button type="button" className="ghost" onClick={() => setItem(null)}>Cancel</button><button className="btn"><Icon name="check" />Save</button></div>
        </header>
        {parts.length > 1 && <div className="editor-tabs" role="group" aria-label="Form sections">{parts.map(([name], i) => <button type="button" key={name} aria-pressed={part === i} onClick={() => setPart(i)}><b>{i + 1}</b>{name}</button>)}</div>}
        <div className="card">{parts[Math.min(part, parts.length - 1)][1]}
          {parts.length > 1 && <div className="step-nav">{part > 0 && <button type="button" className="ghost" onClick={() => setPart(part - 1)}><Icon name="left" size={14} />Back</button>}{part < parts.length - 1 && <button type="button" className="ghost next" onClick={() => setPart(part + 1)}>Next: {parts[part + 1][0]}<Icon name="right" size={14} /></button>}</div>}
        </div>
      </form>}
      {tab !== 'lineup' && !item && !bulk && <div className="card">
        <div className="list-tools"><label className="admin-search"><span className="sr">Search</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}`} /></label>
          {filters.map((k) => <label key={k}><span className="sr">Filter by {label(k)}</span><select value={filter[k] || ''} onChange={(e) => setFilter({ ...filter, [k]: e.target.value })}><option value="">{label(k)}: all</option>{[...new Set(data[tab].map((x) => String(x[k])))].sort().map((o) => <option key={o}>{o}</option>)}</select></label>)}
          <span>{rows.length} of {data[tab].length}</span></div>
        <div className="records"><table><thead><tr>{columns.map((k) => <th key={k}>{label(k)}</th>)}<th>Actions</th></tr></thead><tbody>{rows.map((x) => <tr key={x.id}>{columns.map((k, i) => <td key={k}>{k === 'color' ? <span className="swatch" style={{ background: x[k] }} title={x[k]} /> : i ? x[k] : <b>{x[k]}</b>}</td>)}<td><div className="acts">
          {tab === 'requests' && <><button className="ghost" onClick={() => decide(x, 'Verified')}><Icon name="check" size={14} />Verify and email</button><button className="ghost danger" onClick={() => decide(x, 'Rejected')}><Icon name="close" size={14} />Reject and email</button>{/^https?:\/\//.test(x.proof) && <a className="ghost" href={x.proof} target="_blank" rel="noreferrer"><Icon name="external" size={14} />Proof</a>}</>}
          {!query && !filters.some((k) => filter[k]) && <><button className="ghost arrow-btn" aria-label={`Move ${x[fields[0]]} up`} disabled={data[tab][0].id === x.id} onClick={() => move(tab, x.id, -1)}>▲</button><button className="ghost arrow-btn" aria-label={`Move ${x[fields[0]]} down`} disabled={data[tab].at(-1).id === x.id} onClick={() => move(tab, x.id, 1)}>▼</button></>}
          <button className="ghost" onClick={() => open({ ...x })}><Icon name="edit" size={14} />Edit</button><button className="ghost danger" onClick={() => confirm('Delete this record?') && remove(tab, x.id)}><Icon name="trash" size={14} />Delete</button></div></td></tr>)}</tbody></table>
          {!rows.length && <p>Nothing found.</p>}</div>
      </div>}
    </div>
  </div>)
}