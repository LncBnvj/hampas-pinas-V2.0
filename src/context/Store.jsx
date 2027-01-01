import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SEED } from '../data/seed'
import { derive } from '../data/rating'
import { publicPlayers } from '../data/publicPlayers'
import { supabase } from '../lib/supabase'
const Ctx = createContext()
export const useStore = () => useContext(Ctx)
const NOT_SET_UP = 'Accounts are not switched on yet. Add your Supabase keys (see README).'
const need = () => { if (!supabase) throw new Error(NOT_SET_UP); return supabase }
const check = ({ data, error }) => { if (error) throw new Error(error.message); return data }
// visitors only receive what Row Level Security allows, with ratings left out
const visitorContent = (rows) => ({ ...SEED, players: publicPlayers(SEED), teams: [], lineup: [], alas: [], alasCoaches: [], alasAwards: [], watchlist: [], transfers: [], announcements: [], requests: [], ...rows, ...(rows.publicPlayers ? { players: rows.publicPlayers } : {}) })
// pictures are made smaller before they are stored
const shrink = async (file, max = 1400) => {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(image.width, image.height))
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) })
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  return new Promise((ok) => canvas.toBlob(ok, 'image/webp', 0.86))
}
export function Store({ children }) {
  const [session, setSession] = useState(null)
  const [admin, setAdmin] = useState(false)
  const [raw, setRaw] = useState(() => visitorContent({}))
  const [ready, setReady] = useState(!supabase)
  const [failed, setFailed] = useState('')
  const [recovering, setRecovering] = useState(false)
  const latest = useRef(raw)
  const apply = (next) => { latest.current = next; setRaw(next) }

  const load = async (current) => {
    try {
      const isAdmin = current ? check(await supabase.rpc('is_admin')) === true : false
      const rows = Object.fromEntries(check(await supabase.from('content').select('collection, items')).map((r) => [r.collection, r.items]))
      const requests = isAdmin ? check(await supabase.from('requests').select('*').order('id', { ascending: false }).limit(500)) : []
      setAdmin(isAdmin); setFailed('')
      apply(current ? { ...SEED, ...rows, requests } : visitorContent(rows))
    } catch (problem) { setFailed(problem.message) }
    setReady(true)
  }
  const userId = session?.user?.id
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      setSession(next)
      if (event === 'INITIAL_SESSION' && !next) load(null)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  const first = useRef(true)
  useEffect(() => {
    if (!supabase) return
    if (userId) { first.current = false; setReady(false); setTimeout(() => load(session), 0) } else if (!first.current) { first.current = true; setAdmin(false); load(null) }
  }, [userId])

  const meta = session?.user?.user_metadata || {}
  const user = session ? { id: session.user.id, avatar: meta.hp_avatar || meta.avatar_url || meta.picture || '', name: admin ? 'Admin' : meta.name || meta.full_name || session.user.email, email: session.user.email, team: meta.team || '', role: admin ? 'admin' : 'member' } : null
  // a first Google sign-in has to be confirmed before it becomes a member
  const needsConfirm = !!session && session.user.app_metadata?.provider === 'google' && !meta.accepted_terms && !admin

  const auth = {
    keep: (on) => localStorage.setItem('hp-keep', on ? '1' : '0'),
    signUp: async ({ name, email, password, team }) => check(await need().auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${location.origin}/signin`, data: { name: name.trim(), team: team.trim(), accepted_terms: new Date().toISOString() } } })),
    signIn: async (email, password) => check(await need().auth.signInWithPassword({ email: email.trim(), password })),
    google: async () => check(await need().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/`, queryParams: { prompt: 'select_account' } } })),
    resend: async (email) => check(await need().auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: `${location.origin}/signin` } })),
    forgot: async (email) => check(await need().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/reset-password` })),
    newPassword: async (password) => { check(await need().auth.updateUser({ password })); setRecovering(false) },
    confirmGoogle: async (team) => check(await need().auth.updateUser({ data: { accepted_terms: new Date().toISOString(), team: team.trim() } })),
    adminSignIn: async (email, password) => {
      check(await need().auth.signInWithPassword({ email: email.trim(), password }))
      if (check(await supabase.rpc('is_admin')) !== true) { await supabase.auth.signOut(); throw new Error('This account is not an admin.') }
    },
  }
  const signOut = async () => { await supabase?.auth.signOut(); setSession(null) }

  const members = useMemo(() => (session ? derive(raw) : raw), [raw, session])
  const fail = (problem) => { alert(`Not saved: ${problem.message}`); load(session) }
  const publish = async (changes) => {
    try {
      const all = { ...latest.current, ...changes }
      if (['players', 'teams', 'leagues'].some((k) => k in changes)) changes.publicPlayers = publicPlayers(all)
      check(await supabase.from('content').upsert(Object.entries(changes).filter(([k]) => k !== 'requests').map(([collection, items]) => ({ collection, items }))))
    } catch (problem) { fail(problem) }
  }
  const order = (d) => [...derive(d).players].sort((a, b) => b.rating - a.rating).map((p) => p.id)
  const change = (key, fn) => {
    const d = latest.current
    const next = { ...d, [key]: fn(d[key]) }
    if (['players', 'teams', 'leagues'].includes(key)) {
      const was = order(d), now = order(next)
      if (was.join() !== now.join()) next.players = next.players.map((p) => ({ ...p, move: was.includes(p.id) ? was.indexOf(p.id) - now.indexOf(p.id) : 0 }))
    }
    apply(next)
    publish({ [key]: next[key], ...(next.players !== d.players ? { players: next.players } : {}) })
  }
  const save = async (key, item) => {
    if (key === 'requests') {
      apply({ ...latest.current, requests: latest.current.requests.map((x) => (x.id === item.id ? item : x)) })
      const { error } = await supabase.from('requests').update({ status: item.status, subject: item.subject, details: item.details }).eq('id', item.id)
      return error && fail(error)
    }
    change(key, (list) => (item.id ? list.map((x) => (x.id === item.id ? item : x)) : [{ ...item, id: Date.now() }, ...list]))
  }
  const addMany = (key, items) => change(key, (list) => [...items.map((x, i) => ({ ...x, id: Date.now() + i })), ...list])
  const replaceWhere = (key, test, items) => change(key, (list) => [...list.filter((x) => !test(x)), ...items.map((x, i) => ({ ...x, id: Date.now() + i }))])
  const move = (key, id, by) => change(key, (list) => { const i = list.findIndex((x) => x.id === id), j = i + by; if (i < 0 || j < 0 || j >= list.length) return list; const next = [...list]; [next[i], next[j]] = [next[j], next[i]]; return next })
  const remove = async (key, id) => {
    if (key === 'requests') {
      apply({ ...latest.current, requests: latest.current.requests.filter((x) => x.id !== id) })
      const { error } = await supabase.from('requests').delete().eq('id', id)
      return error && fail(error)
    }
    change(key, (list) => list.filter((x) => x.id !== id))
  }
  const submitRequest = async (item) => { const { status, ...fields } = item; check(await need().from('requests').insert(fields)) }
  const uploadImage = async (file) => {
    const blob = await shrink(file)
    const name = `${crypto.randomUUID()}.${blob.type.split('/')[1]}`
    check(await need().storage.from('pictures').upload(name, blob, { contentType: blob.type, cacheControl: '31536000' }))
    return supabase.storage.from('pictures').getPublicUrl(name).data.publicUrl
  }
  // a member's own profile photo, shown beside their comments
  const uploadAvatar = async (file) => {
    const blob = await shrink(file, 256)
    const folder = session.user.id, name = `photo-${Date.now()}.${blob.type.split('/')[1]}`
    const bucket = need().storage.from('avatars')
    check(await bucket.upload(`${folder}/${name}`, blob, { contentType: blob.type, cacheControl: '31536000' }))
    check(await supabase.auth.updateUser({ data: { hp_avatar: bucket.getPublicUrl(`${folder}/${name}`).data.publicUrl } }))
    const old = check(await bucket.list(folder)).filter((f) => f.name !== name).map((f) => `${folder}/${f.name}`)
    if (old.length) await bucket.remove(old)
  }
  // used by "Restore backup" and "Clear sample content"
  const restore = (saved) => {
    const fixed = JSON.parse(JSON.stringify(saved).replace(/"images\//g, '"/images/'))
    const changes = Object.fromEntries(Object.keys(SEED).filter((k) => k !== 'requests' && Array.isArray(fixed[k])).map((k) => [k, fixed[k]]))
    apply({ ...latest.current, ...changes }); publish({ ...changes })
  }
  const value = { data: members, user, auth, signOut, needsConfirm, recovering, save, addMany, replaceWhere, move, remove, submitRequest, uploadImage, uploadAvatar, restore }
  return <Ctx.Provider value={value}>{!ready ? <p className="boot" role="status">Loading…</p> : <>{failed && <p className="boot error" role="alert">The database could not be reached: {failed}</p>}{children}</>}</Ctx.Provider>
}
