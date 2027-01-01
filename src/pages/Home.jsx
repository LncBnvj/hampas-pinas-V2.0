import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/Store'
import { Section, Card, Grid, Table, Pic, Leagues, Calendar, Purpose } from '../components/ui'
import Icon from '../components/Icon'
import { Opening, Hero, Marquee, Numbers, useReveal } from '../components/Motion'
const Story = ({ n, tag }) => <Link to={`/article/news/${n.id}`}><Card img={n.img} tag={tag || n.league} title={n.title} to="Read story"><p>{n.summary}</p></Card></Link>
function Carousel({ items }) {
  const [at, setAt] = useState(0)
  const count = items.length
  useEffect(() => {
    if (count < 2) return
    const timer = setTimeout(() => setAt((at + 1) % count), 10000)
    return () => clearTimeout(timer)
  }, [at, count])
  if (!count) return <p className="none">No stories yet.</p>
  const now = at % count
  const n = items[now]
  return (<div className="showcase" aria-roledescription="carousel">
    <Link className="slide" key={n.id} to={`/article/news/${n.id}`}><img src={n.img} alt="" />
      <div><span className="chip">{n.league}</span><h2>{n.title}</h2><p>{n.summary}</p><em>Read the story <Icon name="right" size={16} /></em></div></Link>
    <div className="rail">
      <ol>{items.map((x, i) => <li key={x.id}><button className={i === now ? 'on' : ''} aria-current={i === now} onClick={() => setAt(i)}><img src={x.img} alt="" /><span><small>{x.league}</small><strong>{x.title}</strong></span>{i === now && <i key={at} />}</button></li>)}</ol>
      <div className="arrows"><button aria-label="Previous story" onClick={() => setAt((now + count - 1) % count)}><Icon name="left" /></button><span>{now + 1} / {count}</span><button aria-label="Next story" onClick={() => setAt((now + 1) % count)}><Icon name="right" /></button></div>
    </div>
  </div>)
}
const today = () => new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })
const matchRows = (list) => list.map((m) => [m.date, m.league, `${m.teamA} vs ${m.teamB}`, m.venue])
export default function Home() {
  const { data, user } = useStore()
  const [count, setCount] = useState(3)
  const top = data.news.slice(0, 3)
  useReveal(user?.id)
  const ticker = [...data.leagues.map((l) => l.name), ...data.news.slice(0, 3).map((n) => n.title)]
  const stats = [['Players ranked', data.players.length], ['Leagues covered', data.leagues.length], ['Stories published', data.news.length], ['Matches listed', data.matches.length]]
  const ranked = [...data.players].sort((a, b) => b.rating - a.rating).slice(0, 5)
  const upcoming = <Section title="Upcoming matches"><Table head={['Date', 'League', 'Match', 'Venue']} rows={matchRows(data.matches.filter((m) => !m.score))} /></Section>
  const movers = [...data.players].sort((a, b) => b.rating - a.rating).map((p, i) => ({ ...p, rank: i + 1 })).filter((p) => p.move).sort((a, b) => Math.abs(b.move) - Math.abs(a.move))
  if (!user) return (<>
    <Opening />
    <Section><Hero kicker="Hampas Pinas · For the Filipino fan" title="The home of" name="Philippine volleyball" sub="Rankings, scouting reports and stories from the PVL to the collegiate courts."><Link className="btn" to="/rankings"><Icon name="trophy" />See the Top 20</Link><Link className="outline" to="/signup"><Icon name="login" />Join for full access</Link></Hero><Carousel items={top} /></Section>
    <Marquee items={ticker} />
    <Numbers items={stats} />
    <Section title="Latest stories"><Grid className="stack">{data.news.slice(3, 3 + count).map((n) => <Link key={n.id} to={`/article/news/${n.id}`}><Card tag={n.league} title={n.title} to="Read story"><p>{n.summary}</p></Card></Link>)}</Grid>{count + 3 < data.news.length && <p><button className="btn" onClick={() => setCount(count + 3)}><Icon name="plus" />Load more stories</button></p>}</Section>
    <Section title="Unlock the full court"><Grid>{['Team Ranking and Alas Watch', 'Watchlist', 'Transfer Portal'].map((t) => <Link key={t} to="/signin"><Card tag="Members" title={t} to="Sign in"><p>Sign in to view.</p></Card></Link>)}</Grid></Section>
    {upcoming}<Leagues /><Calendar /><Purpose title="Why Hampas Pinas" /><span className="home public" hidden />
  </>)
  return (<>
    <Opening />
    <Section><Hero kicker={today()} title="Welcome back," name={user.name} sub="Here is what is moving in Philippine volleyball."><Link className="btn" to="/rankings"><Icon name="trophy" />Full rankings</Link><Link className="outline" to="/transfers"><Icon name="swap" />Transfers</Link><Link className="outline" to="/alas"><Icon name="flag" />Alas Watch</Link></Hero><Carousel items={top} /></Section>
    <Marquee items={ticker} />
    <Numbers items={stats} />
    <Section title="For you"> <Grid> {data.news.slice(3, 6).map((n) => ( <Story key={n.id} n={n} tag="For You" /> ))} </Grid> </Section>
    <Section title="Ranking movers this week" sub={movers.length ? 'Updates when the player ranking changes.' : 'No ranking changes yet.'}><Table scroll className="movers" head={['Player', 'Team', 'Change', 'Rank', 'PR rating']} rows={movers.map((p) => [<Link to={`/player/${p.id}`}>{p.name}</Link>, p.team, <b className={p.move > 0 ? 'up' : 'down'}>{p.move > 0 ? '▲' : '▼'} {Math.abs(p.move)}</b>, p.rank, p.rating])} /></Section>
    <Section title="Quick access"><Grid>{[['Team Ranking', '/teams', 'Compare club strength, form and projected finish.'], ['Alas Watch', '/alas', 'National squads, coaches and awards.'], ['Watchlist', '/watchlist', 'Players and teams our scouts are following.'], ['Features', '/features', 'Analysis, interviews and match stories.'], ['Transfer Portal', '/transfers', 'Track who is moving between clubs.']].map(([t, to, about]) => <Link key={to} to={to}><Card title={t} to="Open"><p>{about}</p></Card></Link>)}</Grid></Section>
    <Section title="Top 5 player ranking"><Table head={['Rank', 'Player', 'Team', 'PR rating']} rows={ranked.map((p, i) => [i + 1, <Link to={`/player/${p.id}`}>{p.name}</Link>, p.team, p.rating])} /><p><Link className="btn" to="/rankings">See the full ranking<Icon name="right" /></Link></p></Section>
    {upcoming}
    <Section title="Latest results"><Grid empty="No results yet.">{data.matches.filter((m) => m.score).map((m) => {
      const link = /^https?:\/\//.test(m.video) ? m.video : null
      return (<article className="c" key={m.id}>
        {link && <a className="video" href={link} target="_blank" rel="noreferrer" aria-label={`Watch ${m.teamA} vs ${m.teamB} on YouTube (opens in a new tab)`}><img className="pic" src={m.thumbnail || '/images/video1.svg'} alt="" /><span><Icon name="play" size={26} /></span></a>}
        <small>{m.league}</small><h3>{m.teamA} {m.score} {m.teamB}</h3><p>{m.date} · {m.venue}</p>
        {link && <a className="go" href={link} target="_blank" rel="noreferrer">Watch on YouTube<Icon name="right" /></a>}
      </article>)
    })}</Grid></Section>
    <Calendar />
    <Section title="Announcements"><Grid empty="No announcements yet.">{data.announcements.map((a) => <article className="c" key={a.id}><small>Members</small><h3>{a.title}</h3><p className="clamp">{a.body}</p><Link className="go" to={`/article/announcements/${a.id}`}><Icon name="book" />Read announcement</Link></article>)}</Grid></Section>
    <span className="home member" hidden />
  </>)
}
