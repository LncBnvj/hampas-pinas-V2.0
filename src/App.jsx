import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate, Link } from 'react-router-dom'
import { useStore } from './context/Store'
import Layout from './components/Layout'
import Home from './pages/Home'
import SignIn from './pages/SignIn'
const Admin = lazy(() => import('./pages/Admin'))
const Analytics = lazy(() => import('./pages/Analytics'))
import AdminLogin from './pages/AdminLogin'
import Alas from './pages/Alas'
import { ForgotPassword, ResetPassword, ConfirmGoogle } from './pages/Account'
import { Page, POLICIES } from './pages/Legal'
import { Rankings, Player } from './pages/Players'
import { Teams, Team } from './pages/Teams'
import { Features, Watchlist, Article, Transfers, Request, About } from './pages/Content'
const TITLES = { rankings: 'Player Rankings', teams: 'Team Ranking', team: 'Team', player: 'Player', alas: 'Alas Watch', watchlist: 'Watchlist', features: 'Features', article: 'Story', transfers: 'Transfer Portal', request: 'Submit a Request', about: 'About', signin: 'Sign in', signup: 'Create account' }
const NotFound = () => <div className="auth-page"><div className="admin-gate"><h1>Page not found</h1><p>The address may be wrong or the page has moved.</p><Link className="btn" to="/">Go to Home</Link></div></div>
export default function App() {
  const { user, needsConfirm, recovering } = useStore()
  const { pathname } = useLocation()
  const go = useNavigate()
  useEffect(() => { const name = TITLES[pathname.split('/')[1]]; document.title = name ? `${name} · Hampas Pinas` : 'Hampas Pinas · Philippine volleyball' }, [pathname])
  useEffect(() => { if (recovering) go('/reset-password') }, [recovering])
  const member = (el) => (user ? el : <Navigate to="/signin" replace />)
  if (needsConfirm) return <Layout><ConfirmGoogle /></Layout>
  return (
    <Layout><Routes>
      <Route path="/" element={<Home />} /><Route path="/rankings" element={<Rankings />} /><Route path="/player/:id" element={<Player />} />
      <Route path="/features" element={<Features />} /><Route path="/article/:type/:id" element={<Article />} /><Route path="/about" element={<About />} />
      <Route path="/signin" element={<SignIn />} /><Route path="/signup" element={<SignIn mode="signup" />} />
      <Route path="/forgot-password" element={<ForgotPassword />} /><Route path="/reset-password" element={<ResetPassword />} /><Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/teams" element={member(<Teams />)} /><Route path="/team/:id" element={member(<Team />)} /><Route path="/alas" element={member(<Alas />)} />
      <Route path="/watchlist" element={member(<Watchlist />)} /><Route path="/transfers" element={member(<Transfers />)} /><Route path="/request" element={member(<Request />)} />
      {POLICIES.map(([path, doc]) => <Route key={path} path={path} element={<Page key={path} doc={doc} />} />)}
      <Route path="/admin" element={user?.role === 'admin' ? <Suspense fallback={<p className="boot">Loading…</p>}><Admin /></Suspense> : <Navigate to="/" replace />} /><Route path="/admin/analytics" element={user?.role === 'admin' ? <Suspense fallback={<p className="boot">Loading…</p>}><Analytics /></Suspense> : <Navigate to="/" replace />} /><Route path="*" element={<NotFound />} />
    </Routes></Layout>
  )
}
