import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/Store'
import { RULES, Rules, TeamInput } from './SignIn'
import Icon from '../components/Icon'
const Card = ({ icon, title, children }) => <div className="auth-page"><div className="admin-gate"><span className="lock"><Icon name={icon} size={28} /></span><h1>{title}</h1>{children}</div></div>
const useTask = () => {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return { error, setError, busy, run: async (task) => { setBusy(true); setError(''); try { await task() } catch (problem) { setError(problem.message) } setBusy(false) } }
}
export function ForgotPassword() {
  const { auth } = useStore()
  const { error, busy, run } = useTask()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  if (sent) return <Card icon="send" title="Check your email"><p>If an account exists for <b>{email}</b>, a link to set a new password is on its way.</p><Link to="/signin">Back to sign in</Link></Card>
  return (<Card icon="user" title="Forgot password">
    <p>Enter your registered email and we will send you a reset link.</p>
    <form onSubmit={(e) => { e.preventDefault(); run(async () => { await auth.forgot(email); setSent(true) }) }}>
      <label>Email address<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}><Icon name="send" />Send reset link</button>
    </form>
    <Link to="/signin">Back to sign in</Link></Card>)
}
export function ResetPassword() {
  const { auth, user } = useStore()
  const go = useNavigate()
  const { error, setError, busy, run } = useTask()
  const [password, setPassword] = useState('')
  const [again, setAgain] = useState('')
  const [done, setDone] = useState(false)
  if (done) return <Card icon="check" title="Password changed"><p>You are signed in with your new password.</p><button className="btn" onClick={() => go('/')}>Continue</button></Card>
  if (!user) return <Card icon="info" title="Link expired"><p>This reset link is no longer valid. Links work once and for a limited time.</p><Link to="/forgot-password">Send a new link</Link></Card>
  const submit = (e) => {
    e.preventDefault()
    if (!RULES.every(([, ok]) => ok(password))) return setError('Your password does not meet all the rules yet.')
    if (password !== again) return setError('The two passwords do not match.')
    run(async () => { await auth.newPassword(password); setDone(true) })
  }
  return (<Card icon="shield" title="Set a new password">
    <form onSubmit={submit}>
      <label>New password<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></label>
      <Rules value={password} />
      <label>Confirm new password<input type="password" required value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>Save new password</button>
    </form></Card>)
}
export function ConfirmGoogle() {
  const { auth, user, signOut } = useStore()
  const { error, busy, run } = useTask()
  const [team, setTeam] = useState('')
  return (<Card icon="user" title="Confirm your account">
    <p>You are signing in with Google as <b>{user.email}</b>. Create your Hampas Pinas account with this email?</p>
    <form onSubmit={(e) => { e.preventDefault(); run(() => auth.confirmGoogle(team)) }}>
      <TeamInput value={team} onChange={setTeam} />
      <label className="agree"><input type="checkbox" required /><span>I am at least 13, or have a parent’s permission, and I agree to the Terms of Use and Privacy Policy.</span></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}><Icon name="check" />Yes, create my account</button>
    </form>
    <button type="button" className="guest" onClick={signOut}>No, use a different account</button></Card>)
}
