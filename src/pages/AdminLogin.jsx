import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/Store'
import Icon from '../components/Icon'
// Not linked anywhere. Only accounts listed in the database's admins table get in.
export default function AdminLogin() {
  const { auth } = useStore()
  const go = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const form = new FormData(e.target)
    setBusy(true); setError('')
    auth.keep(form.has('keep'))
    try { await auth.adminSignIn(form.get('email'), form.get('password')); go('/admin') }
    catch (problem) { setError(problem.message) }
    setBusy(false)
  }
  return (<div className="auth-page"><form className="admin-gate" onSubmit={submit}>
    <span className="lock"><Icon name="shield" size={28} /></span><h1>Admin sign in</h1><p>For the site owner only.</p>
    <label>Email<input name="email" type="email" required autoComplete="username" /></label>
    <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
    <label className="keep"><input type="checkbox" name="keep" />Keep me signed in on this device</label>
    {error && <p className="error" role="alert">{error}</p>}
    <button className="btn" disabled={busy}><Icon name="login" />{busy ? 'Checking…' : 'Sign in'}</button>
  </form></div>)
}
