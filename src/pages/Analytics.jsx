import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Icon from '../components/Icon'
const CARDS = [['registered', 'Registered users', 'user'], ['new7', 'New in 7 days', 'plus'], ['new30', 'New in 30 days', 'calendar'], ['active30', 'Signed in, last 30 days', 'chart'], ['confirmed', 'Confirmed emails', 'check'], ['google', 'Joined with Google', 'star'], ['premium', 'Premium members', 'trophy']]
export default function Analytics() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const load = async () => { const { data, error } = await supabase.rpc('admin_stats'); if (error) setError(`${error.message}. Have you run the latest supabase/schema.sql?`); else { setStats(data); setError('') } }
  useEffect(() => { load() }, [])
  const premium = async (e) => {
    e.preventDefault()
    const form = new FormData(e.target)
    const { data, error } = await supabase.rpc('admin_set_premium', { member_email: form.get('email'), days: Number(form.get('days')) })
    setMessage(error ? error.message : data); if (!error) load()
  }
  const top = Math.max(1, ...(stats?.daily || []).map((d) => d.count))
  return (<div className="analytics">
    <header><div><h1>Analytics</h1><p>Counts come from your member accounts.</p></div><div><button className="ghost" onClick={load}><Icon name="clock" size={14} />Refresh</button><Link className="ghost" to="/admin"><Icon name="left" size={14} />Back to admin</Link></div></header>
    {error && <p className="error" role="alert">{error}</p>}
    {!stats && !error && <p>Loading…</p>}
    {stats && <>
      <div className="stat-cards">{CARDS.map(([key, label, icon]) => <article key={key}><Icon name={icon} size={20} /><b>{stats[key] ?? 0}</b><span>{label}</span></article>)}</div>
      <section><h2>New sign-ups, last 30 days</h2>
        <div className="bars" role="img" aria-label={`${stats.new30 ?? 0} sign-ups in the last 30 days`}>{(stats.daily || []).map((d) => <i key={d.day} title={`${d.day}: ${d.count}`} style={{ height: `${Math.max(2, (d.count / top) * 100)}%` }} />)}</div>
        <p className="range"><span>{stats.daily?.[0]?.day}</span><span>Busiest day: {Math.max(0, ...(stats.daily || []).map((d) => d.count))}</span><span>{stats.daily?.at(-1)?.day}</span></p></section>
      <section><h2>Requests</h2><div className="stat-cards">{['Under review', 'Verified', 'Rejected'].map((s) => <article key={s}><b>{stats.requests?.[s] ?? 0}</b><span>{s}</span></article>)}</div></section>
      <section><h2>Premium access</h2><p>For testing paid features before payments exist. No money is collected.</p>
        <form onSubmit={premium}><label>Member email<input type="email" name="email" required /></label><label>Length<select name="days"><option value="30">30 days</option><option value="365">1 year</option><option value="0">Remove premium</option></select></label><button className="btn">Apply</button></form>
        {message && <p className="notice" role="status">{message}</p>}</section>
    </>}
  </div>)
}
