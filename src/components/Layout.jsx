import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { FaFacebook, FaInstagram, FaYoutube, FaEnvelope, FaXTwitter } from 'react-icons/fa6'
import { SOCIAL, CONTACT_EMAIL } from '../config'
import { POLICIES } from '../pages/Legal'
import { useStore } from '../context/Store'
const ICONS = { '/': 'home', '/rankings': 'trophy', '/teams': 'team', '/alas': 'flag', '/watchlist': 'eye', '/features': 'news', '/transfers': 'swap', '/about': 'info', '/request': 'send' }
const PUBLIC = [['Home', '/'], ['Player Rankings', '/rankings'], ['Features', '/features'], ['About', '/about']]
const MEMBER = [['Home', '/'], ['Player Rankings', '/rankings'], ['Team Ranking', '/teams'], ['Alas Watch', '/alas'], ['Watchlist', '/watchlist'], ['Features', '/features'], ['Transfer Portal', '/transfers'], ['About', '/about'], ['Submit a Request', '/request']]
export default function Layout({ children }) {
  const { user, signOut, data } = useStore()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])
  const links = user ? MEMBER : PUBLIC
  return (
    <div className="p">
      <header className="bar">
        <b>HAMPAS <span className="on">PINAS</span></b>
        <button className="btn menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} />Menu</button>
        <nav className={open ? 'open' : ''}>
          {links.map(([t, to]) => <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'on' : '')}><Icon name={ICONS[to]} size={16} />{t}</NavLink>)}
          {user?.role === 'admin' && <NavLink to="/admin"><Icon name="shield" size={16} />Admin</NavLink>}
          {user ? <button className="btn" onClick={signOut}><Icon name="logout" />Sign out ({user.name.split(' ')[0]})</button> : <Link className="btn" to="/signin"><Icon name="login" />Sign in</Link>}
        </nav>
      </header>
      <main className={!user && pathname === '/' ? 'public-home' : ''}>{children}</main>
      <footer>
        <div className="fg">
          <div><h3>HAMPAS <span className="on">PINAS</span></h3><p>The Philippines’ independent volleyball hub: credible, data-driven coverage.</p><p className="social">{[['Facebook', SOCIAL.facebook, FaFacebook], ['X', SOCIAL.x, FaXTwitter], ['Instagram', SOCIAL.instagram, FaInstagram], ['YouTube', SOCIAL.youtube, FaYoutube], ['Email', `mailto:${CONTACT_EMAIL}`, FaEnvelope]].map(([name, href, Glyph]) => <a key={name} href={href} aria-label={name} title={name} {...(name === 'Email' ? {} : { target: '_blank', rel: 'noreferrer' })}><Glyph aria-hidden="true" /></a>)}</p></div>
          <div><h3>Explore</h3>{links.map(([t, to]) => <p key={to}><Link to={to}><Icon name={ICONS[to]} size={15} />{t}</Link></p>)}</div>
          <div><h3>Leagues</h3>{data.leagues.map((l) => <p key={l.id}>{l.name}</p>)}</div>
          <div><h3>Help</h3><p><Link to={user ? '/request' : '/signin'}>{user ? 'Submit a request' : 'Sign in'}</Link></p><p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p></div><div><h3>Policies</h3>{POLICIES.map(([to, d]) => <p key={to}><Link to={to}>{d.title}</Link></p>)}</div>
        </div>
        <p className="end">© 2026 Hampas Pinas. All rights reserved. All content is protected.</p>
      </footer>
    </div>
  )
}
