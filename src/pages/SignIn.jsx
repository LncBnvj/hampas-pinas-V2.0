import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useStore } from '../context/Store'
import Icon from '../components/Icon'

export const RULES = [['At least 8 characters', (p) => p.length >= 8], ['A letter', (p) => /[A-Za-z]/.test(p)], ['A number', (p) => /\d/.test(p)]]
export const Rules = ({ value }) => <ul className="rules">{RULES.map(([text, ok]) => <li key={text} className={ok(value) ? 'met' : ''}><Icon name={ok(value) ? 'check' : 'close'} size={13} />{text}</li>)}</ul>
export const TeamInput = ({ value, onChange }) => {
  const { data } = useStore()
  return (<label>Favorite team (optional)<input value={value} onChange={(e) => onChange(e.target.value)} list="fav-teams" maxLength="60" autoComplete="off" placeholder="Type your team, or pick one" />
    <datalist id="fav-teams">{[...new Set(data.players.map((p) => p.team).concat(data.teams.map((t) => t.name)))].filter(Boolean).sort().map((t) => <option key={t} value={t} />)}</datalist></label>)
}
export default function SignIn({ mode = 'signin' }) {
  const signup = mode === 'signup'
  const { auth, user } = useStore()
  const { state } = useLocation() // set when someone came here from a discussion
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', team: '' })
  const [show, setShow] = useState(false)
  const [keep, setKeep] = useState(true)
  const [error, setError] = useState('')
  const [sent, setSent] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={state?.from || '/'} replace />
  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setError('') }
  const field = (key) => ({ name: key, value: form[key], onChange: (e) => set(key, e.target.value) })
  const run = async (task) => { setBusy(true); setError(''); try { await task() } catch (problem) { setError(problem.message) } setBusy(false) }
  const submit = (e) => {
    e.preventDefault()
    if (signup && !RULES.every(([, ok]) => ok(form.password))) return setError('Your password does not meet all the rules yet.')
    if (signup && form.password !== form.confirm) return setError('The two passwords do not match.')
    auth.keep(keep)
    run(async () => { if (signup) { const out = await auth.signUp(form); if (!out.session) setSent(form.email) } else await auth.signIn(form.email, form.password) })
  }
  return (<div className="auth-page"><div className="auth">
    <aside>
      <p className="eyebrow">Hampas Pinas</p>
      <h2>{signup ? 'Join the court' : 'Welcome back'}</h2>
      <p>A free member account opens:</p>
      <ul>{['Full player rankings and PR ratings', 'Team ranking and Alas Watch', 'Watchlist and Transfer Portal', 'Submit requests and corrections'].map((t) => <li key={t}><Icon name="check" size={16} />{t}</li>)}</ul>
    </aside>
    <div className="auth-form">
      {sent ? (<div className="sent-box" role="status"><span className="lock"><Icon name="send" size={28} /></span><h1>Check your email</h1>
        <p>We sent a confirmation link to <b>{sent}</b>. Open it to finish creating your account. If you already have an account with this email, sign in or reset your password instead.</p>
        <button className="btn" disabled={busy} onClick={() => run(() => auth.resend(sent))}>Send it again</button>{error && <p className="error">{error}</p>}<p><Link to="/signin" onClick={() => setSent('')}>Back to sign in</Link></p></div>) : (<>
        <nav aria-label="Account"><Link className={signup ? '' : 'on'} to="/signin" state={state}>Sign in</Link><Link className={signup ? 'on' : ''} to="/signup" state={state}>Create account</Link></nav>
        <h1>{signup ? 'Create your account' : 'Sign in'}</h1>
        <button type="button" className="google" onClick={() => { auth.keep(keep); run(auth.google) }}><span aria-hidden="true">G</span>{signup ? 'Sign up with Google' : 'Sign in with Google'}</button>
        <p className="or"><span>or use your email</span></p>
        <form onSubmit={submit}>
          {signup && <label>Full name<input {...field('name')} required maxLength="80" autoComplete="name" /></label>}
          <label>Email address<input {...field('email')} type="email" required autoComplete="email" /></label>
          <label>Password<span className="pw"><input {...field('password')} type={show ? 'text' : 'password'} required autoComplete={signup ? 'new-password' : 'current-password'} /><button type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></span></label>
          {signup && <>
            <Rules value={form.password} />
            <label>Confirm password<input {...field('confirm')} type={show ? 'text' : 'password'} required autoComplete="new-password" /></label>
            <TeamInput value={form.team} onChange={(v) => set('team', v)} />
            <label className="agree"><input type="checkbox" required /><span>I am at least 13, or have a parent’s permission, and I agree to the <Link to="/terms">Terms of Use</Link> and <Link to="/privacy">Privacy Policy</Link>.</span></label>
          </>}
          <div className="keep-row"><label className="keep"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />Keep me signed in</label>{!signup && <Link to="/forgot-password">Forgot password?</Link>}</div>
          {error && <p className="error" role="alert">{error}</p>}
          {/not confirmed/i.test(error) && <button type="button" className="guest" onClick={() => run(async () => { await auth.resend(form.email); setSent(form.email) })}>Send the confirmation email again</button>}
          <button className="btn" disabled={busy}><Icon name={signup ? 'user' : 'login'} />{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button>
        </form></>)}
    </div>
  </div></div>)
}
