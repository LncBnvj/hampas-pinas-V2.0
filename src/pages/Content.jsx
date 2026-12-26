import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/Store'
import { Section, Card, Grid, Table, Pic, useFilters, Leagues, Back } from '../components/ui'
import Icon from '../components/Icon'
import { CONTACT_EMAIL } from '../config'
import { STAT_KEYS, POSITIONS } from '../data/seed'
import { PageHero } from '../components/Page'
export function Features() {
  const { data } = useStore()
  const [list, bar] = useFilters(data.news, [['category', 'Category'], ['league', 'League']], 'title', 'Story title')
  const [lead, ...rest] = list
  return (<div className="mag-page">
    <PageHero mark="FEATURES" eyebrow="Magazine" title="Features" text="News, analysis and stories from every league." />
    <div className="page-body">
      {bar}
      {!lead && <p>No stories match.</p>}
      {lead && <div className="front">
        <Link className="lead-story" to={`/article/news/${lead.id}`}><img src={lead.img} alt="" /><div><span className="chip">{lead.category}</span><h2>{lead.title}</h2><p>{lead.summary}</p><small>{lead.league} · {lead.date}</small></div></Link>
        <ol className="briefs">{rest.slice(0, 4).map((n, i) => <li key={n.id}><Link to={`/article/news/${n.id}`}><b>0{i + 1}</b><span><strong>{n.title}</strong><small>{n.category} · {n.date}</small></span></Link></li>)}</ol>
      </div>}
      <div className="tiles">{rest.slice(4).map((n) => <Link className="story-tile" key={n.id} to={`/article/news/${n.id}`}><img src={n.img} alt="" /><span className="chip">{n.category}</span><h3>{n.title}</h3><p>{n.summary}</p><em>Read article <Icon name="right" size={15} /></em></Link>)}</div>
    </div>
  </div>)
}
export function Watchlist() {
  const { data } = useStore()
  const [category, setCategory] = useState('')
  const [filtered, bar] = useFilters(data.watchlist, [['league', 'League']], 'name', 'Player or team')
  const list = filtered.filter((w) => !category || w.category === category)
  return (<div className="scout-page">
    <PageHero mark="SCOUT" eyebrow="Scouting desk" title="Hampas Watchlist" text="Players and teams our scouts are following." />
    <div className="page-body">
      <div className="chips" role="group" aria-label="Category">{['', ...new Set(data.watchlist.map((w) => w.category))].map((c) => <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>{c || 'Everyone'}</button>)}</div>
      {bar}
      <div className="posters">{list.map((w) => <Link className="poster" key={w.id} to={`/article/watchlist/${w.id}`}><img src={w.img} alt="" /><div><span className="chip">{w.category}</span><h3>{w.name}</h3><p>{w.summary}</p><em>{w.league} · Read the report <Icon name="right" size={15} /></em></div></Link>)}</div>
      {!list.length && <p>No one matches these filters.</p>}
    </div>
  </div>)
}
export function Article() {
  const { type, id } = useParams()
  const { data, user } = useStore()
  const a = (type === 'news' || user) && ['news', 'watchlist', 'announcements'].includes(type) && data[type].find((x) => String(x.id) === id)
  if (!a) return <Section title="Article not available" sub="It may be for members only." />
  const back = { news: ['/features', 'Back to Features'], watchlist: ['/watchlist', 'Back to Watchlist'], announcements: ['/', 'Back to Home'] }[type]
  return (<><Section><h1>{a.title || a.name}</h1><p>{type === 'announcements' ? 'Member announcement' : `${a.category} · ${a.league}`}</p></Section><Section><article style={{ maxWidth: 760, margin: 'auto' }}>{a.img && <Pic src={a.img} />}<div className="pre">{a.body}</div><Back to={back[0]}>{back[1]}</Back></article></Section></>)
}
const STATUS = ['Confirmed', 'Pending', 'Rumored']
export function Transfers() {
  const { data } = useStore()
  const [status, setStatus] = useState('')
  const moves = [...data.transfers].sort((a, b) => String(b.date).localeCompare(String(a.date)))
  const [filtered, bar] = useFilters(moves, [['league', 'League'], ['pos', 'Position']], 'player', 'Player name')
  const list = filtered.filter((t) => !status || t.status === status)
  return (<div className="move-page"><PageHero mark="MOVES" eyebrow="Off season 2026" title="Transfer Portal" text="Player movements across leagues, newest first." /><div className="page-body">
    <h2>Latest confirmed</h2>
    <div className="spotlight">{moves.filter((t) => t.status === 'Confirmed').slice(0, 3).map((t) => <article key={t.id}><img src={t.img} alt="" /><h3>{t.player}</h3><small>{t.pos} · {t.date}</small><p><span>{t.from}</span><Icon name="right" /><b>{t.to}</b></p></article>)}</div>
    <h2>All moves</h2>
    <div className="tabs" role="group" aria-label="Filter by status">{['', ...STATUS].map((s) => <button key={s} aria-pressed={status === s} onClick={() => setStatus(s)}><b>{s ? moves.filter((t) => t.status === s).length : moves.length}</b>{s || 'All moves'}</button>)}</div>
    {bar}
    <div className="deals">
      <div className="deal head" aria-hidden="true"><span>Player</span><span>From</span><span /><span>To</span><span>Status</span><span>Date</span></div>
      <div className="hidden-scroll" tabIndex={0} role="region" aria-label="Transfer list">{list.length ? list.map((t) => (
        <article className="deal" key={t.id}>
          <span className="who"><img src={t.img} alt="" /><span><b>{t.player}</b><small>{t.pos} · {t.league}</small></span></span>
          <span className="from"><small>From</small>{t.from}</span>
          <span className="arrow"><Icon name="right" size={20} /></span>
          <span className="to"><small>To</small><b>{t.to}</b></span>
          <span><span className={`badge ${String(t.status).toLowerCase()}`}>{t.status}</span></span>
          <time>{t.date}</time>
        </article>)) : <p className="empty">Nothing matches these filters.</p>}</div>
    </div>
    <p><Link className="btn" to="/request"><Icon name="send" />Report a transfer</Link></p>
  </div></div>)
}
const STEPS = [['send', 'You send it', 'Add the details and your email.'], ['search', 'We check it', 'An admin compares it with official sources.'], ['check', 'You get the result', 'We email you whether it was verified or rejected.']]
// fields: [name, label, kind, required]. kind: text, url, date, number, long, or a list name
const TYPES = [
  { name: 'Transfer report', icon: 'swap', hint: 'A player is moving clubs', needs: 'Old team, new team and a link to an announcement.', fields: [['subject', 'Player name', 'players', true], ['from', 'From team', 'teams', true], ['to', 'To team', 'teams', true], ['date', 'Date of the move', 'date', true], ['proof', 'Announcement link', 'url', true], ['details', 'Anything else', 'long', false]] },
  { name: 'Stat correction', icon: 'chart', hint: 'A number looks wrong', needs: 'The statistic, both values and an official box score.', fields: [['subject', 'Player name', 'players', true], ['match', 'League and conference', 'leagues', true], ['stat', 'Which statistic', 'stats', true], ['current', 'Value shown now', 'number', true], ['correct', 'Correct value', 'number', true], ['proof', 'Official box score link', 'url', true]] },
  { name: 'News tip', icon: 'news', hint: 'Something we should cover', needs: 'A headline and what happened. A link helps.', fields: [['subject', 'Headline', 'text', true], ['league', 'League', 'leagues', true], ['details', 'What happened?', 'long', true], ['proof', 'Source link (optional)', 'url', false]] },
  { name: 'New player', icon: 'user', hint: 'Someone is missing', needs: 'Name, team, position and an official roster link.', fields: [['subject', 'Full name', 'text', true], ['team', 'Current team', 'teams', true], ['position', 'Position', 'positions', true], ['height', 'Height', 'text', false], ['proof', 'Official roster link', 'url', true]] },
]
export function Request() {
  const { data, submitRequest } = useStore()
  const [problem, setProblem] = useState('')
  const [type, setType] = useState(TYPES[0].name)
  const [sent, setSent] = useState(null)
  const current = TYPES.find((t) => t.name === type)
  const lists = { players: data.players.map((p) => p.name), teams: data.teams.map((t) => t.name), leagues: data.leagues.flatMap((l) => l.conferences.split('\n')), stats: STAT_KEYS, positions: POSITIONS }
  const control = ([name, label, kind, required]) => {
    const shared = { name, required, maxLength: kind === 'url' ? 500 : 200 }
    if (kind === 'long') return <textarea {...shared} rows="4" maxLength="600" />
    if (lists[kind]) return <><input {...shared} list={`request-${kind}`} autoComplete="off" placeholder="Type or choose" /><datalist id={`request-${kind}`}>{lists[kind].map((o) => <option key={o} value={o} />)}</datalist></>
    return <input {...shared} type={kind} step={kind === 'number' ? 'any' : undefined} placeholder={kind === 'url' ? 'https://' : undefined} />
  }
  const submit = async (e) => {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.target))
    const extra = current.fields.filter(([k]) => !['subject', 'proof', 'details'].includes(k) && form[k]).map(([k, label]) => `${label}: ${form[k]}`)
    try { await submitRequest({ type, subject: form.subject, email: form.email, details: [...extra, form.details].filter(Boolean).join('; '), proof: form.proof || '' }); setProblem(''); setSent({ type, subject: form.subject, email: form.email }) }
    catch (error) { setProblem(error.message) }
  }
  return (<><Section><h1>Help us get it right</h1><p>Send a transfer, correction or tip. Nothing is published until an admin verifies it.</p></Section>
    <Section>
      <ol className="steps">{STEPS.map(([icon, title, text], i) => <li key={title} className={sent ? (i === 0 ? 'done' : i === 1 ? 'now' : '') : i === 0 ? 'now' : ''}><span><Icon name={icon} size={22} /></span><div><b>{title}</b><p>{text}</p></div></li>)}</ol>
      {sent ? (<div className="sheet sent" role="status"><span className="tick"><Icon name="check" size={36} /></span><h2>Thank you, we have it</h2><p>Your {sent.type.toLowerCase()} about <b>{sent.subject}</b> is under review. The result will be sent to <b>{sent.email}</b>.</p><button className="btn" onClick={() => setSent(null)}><Icon name="plus" />Send another</button></div>) : (
        <form className="sheet" onSubmit={submit}>
          <fieldset><legend>What are you sending?</legend><div className="choices">{TYPES.map((t) => <label key={t.name} className={type === t.name ? 'on' : ''}><input type="radio" name="kind" checked={type === t.name} onChange={() => setType(t.name)} /><Icon name={t.icon} size={26} /><b>{t.name}</b><small>{t.hint}</small></label>)}</div></fieldset>
          <p className="needs"><Icon name="info" size={16} />You will need: {current.needs}</p>
          <div className="fields" key={type}>
            {current.fields.map((field) => <label key={field[0]} className={field[2] === 'long' ? 'wide' : ''}>{field[1]}{control(field)}</label>)}
            <label className="wide">Your email<input name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></label>
          </div>
          <label className="agree"><input type="checkbox" required /><span>This is accurate as far as I know, and I have read the <Link to="/privacy">Privacy Policy</Link>.</span></label>
          {problem && <p className="error" role="alert">{problem}</p>}
          <button className="btn"><Icon name="send" />Send for verification</button>
        </form>)}
    </Section></>)
}
const VALUES = [['check', 'Accuracy', 'We check names, numbers and sources before we publish.'], ['chart', 'Context', 'Analytics and scouting reports explain what the box score cannot.'], ['news', 'Storytelling', 'Athletes get the recognition they have earned, told with care.'], ['team', 'Community', 'A home for fans, athletes and stakeholders who live the sport.']]
const PURPOSE = [['flag', 'Mission', 'To deliver professional-grade volleyball coverage, analytics, and storytelling that elevates the sport across all levels.'], ['eye', 'Vision', 'To become the leading digital destination and trusted reference point for the global Filipino volleyball community.'], ['trophy', 'Goal', 'To amplify local talent, foster engaged fandom, and contribute to the long-term growth of Philippine volleyball.']]
const FEATURES = [['trophy', 'Player and team rankings', 'Compare players by league and position, and clubs by power rating.'], ['flag', 'Alas Watch', 'National squads from U16 to seniors, with coaches and honors.'], ['eye', 'Watchlist', 'Prospects, rising stars and teams our scouts are following.'], ['swap', 'Transfer Portal', 'Confirmed, pending and rumored player movements.']]
const HOW = [['chart', 'Players', 'PR rating is 50% match statistics for the position, 30% team impact and 20% competition level.'], ['team', 'Teams', 'Power rating is 50% roster strength, 30% the last finish and 20% league strength.'], ['search', 'Verification', 'Reports and corrections are checked against official sources before they appear.']]
const FAQ = [['Is Hampas Pinas an official league site?', 'No. It is an independent volleyball hub and is not endorsed by any league or team.'], ['Are the ratings official statistics?', 'No. They are Hampas Pinas’ own index, calculated from the information on each profile.'], ['Do I need an account?', 'News and the Top 20 are open to everyone. A free account opens the member pages.'], ['I found a mistake. What do I do?', 'Send it through Submit a Request with a proof link, and we will email you the result.']]
const Tiles = ({ items }) => <Grid>{items.map(([icon, title, text]) => <article className="c tile" key={title}><span className="badge"><Icon name={icon} size={24} /></span><h3>{title}</h3><p>{text}</p></article>)}</Grid>
export const About = () => (<>
  <Section><h1>About Hampas Pinas</h1><p className="lead">The Philippines’ premier independent volleyball hub, built from a deep passion for the sport and a commitment to credible, data-driven coverage.</p></Section>
  <Section title="Our story"><div className="story">
    <div><p>Created for fans, athletes and stakeholders alike, Hampas Pinas bridges the gap between the game on the court and the community that lives and breathes it.</p><p>We cover every level, from grassroots and collegiate competitions to professional leagues and national team campaigns. Through scouting reports and rankings, we present volleyball as a growing movement.</p>
      <blockquote>More than a media platform, Hampas Pinas is a community where Filipino volleyball is celebrated on a global stage.</blockquote></div>
    <img src="/images/team2.svg" alt="" />
  </div></Section>
  <Section title="Mission, vision and goal"><Tiles items={PURPOSE} /></Section>
  <Section title="What we stand for"><Tiles items={VALUES} /></Section>
  <Section title="What you can do here"><Tiles items={FEATURES} /></Section>
  <Section title="How our rankings work"><Tiles items={HOW} /></Section>
  <Leagues />
  <Section title="Frequently asked"><div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></Section>
  <Section title="Contact us" sub="Media, partnerships, athletes and fans are welcome."><p><a className="btn" href={`mailto:${CONTACT_EMAIL}`}><Icon name="send" />{CONTACT_EMAIL}</a></p></Section>
  <Section title="Be part of it" sub="Spotted a correction, a transfer or a story we should cover? Tell us."><Link className="btn" to="/request"><Icon name="send" />Submit a request</Link></Section>
  <span className="home public about" hidden />
</>)
