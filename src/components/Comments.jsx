import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../context/Store'
import { commentPage, replyPage, postComment, deleteComment } from '../lib/comments'
import Icon from './Icon'

const MAX = 1000
const FIRST_COMMENTS = 5, MORE_COMMENTS = 5
const FIRST_REPLIES = 2, MORE_REPLIES = 5 // FIRST_REPLIES matches reply_page(p.id, 0, 2) in schema.sql
const when = (iso) => new Date(iso).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })

function Avatar({ name, src }) {
  const [broken, setBroken] = useState('')
  if (src && broken !== src) return <img className="cm-avatar" src={src} alt="" referrerPolicy="no-referrer" onError={() => setBroken(src)} />
  return <span className="cm-avatar" aria-hidden="true">{(name || '?').trim().charAt(0).toUpperCase()}</span>
}

function SignInPrompt({ action }) {
  const { pathname } = useLocation()
  return (<div className="cm-prompt">
    <p>Sign in or create a free account to {action}.</p>
    <Link className="btn" to="/signin" state={{ from: pathname }}><Icon name="login" />Sign in</Link>
    <Link className="cm-link" to="/signup" state={{ from: pathname }}>Create account</Link>
  </div>)
}

function Composer({ label, button, onSubmit, onCancel, autoFocus }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const length = text.trim().length
  const submit = async (e) => {
    e?.preventDefault()
    if (busy || !length || length > MAX) return
    setBusy(true); setError('')
    try { await onSubmit(text.trim()); setText('') }
    catch (problem) { setError(problem.message) } // the draft stays in the box
    setBusy(false)
  }
  return (<form className="cm-form" onSubmit={submit}>
    <textarea aria-label={label} placeholder={label} rows="2" value={text} autoFocus={autoFocus} readOnly={busy}
      onChange={(e) => { setText(e.target.value); setError('') }}
      onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit(e) }} />
    <div className="cm-form-row">
      <small className={length > MAX ? 'cm-over' : ''}>{length > MAX ? `${length - MAX} characters too long` : `${length}/${MAX}`}</small>
      {onCancel && <button type="button" className="cm-link" onClick={onCancel}>Cancel</button>}
      <button className="btn" disabled={busy || !length || length > MAX}><Icon name="send" />{busy ? 'Posting…' : button}</button>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
  </form>)
}

function Comment({ c, onReply, onDelete }) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const remove = async () => {
    setBusy(true); setError('')
    try { await onDelete(c) } catch (problem) { setError(problem.message); setBusy(false) }
  }
  if (c.deleted) return <p className="cm-gone">This comment was deleted.</p>
  return (<div className="cm-item">
    <Avatar name={c.name} src={c.avatar} />
    <div className="cm-main">
      <p className="cm-meta"><strong>{c.name}</strong>{c.staff && <span className="cm-staff">Staff</span>}<time dateTime={c.created_at}>{when(c.created_at)}</time></p>
      {c.reply_to && <p className="cm-to">Replying to {c.reply_to}</p>}
      <p className="cm-body">{c.body}</p>
      <div className="cm-actions">
        <button type="button" className="cm-link" onClick={() => onReply(c)}>Reply</button>
        {c.can_delete && (asking
          ? <><span>Delete this comment?</span><button type="button" className="cm-link cm-danger" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete'}</button><button type="button" className="cm-link" onClick={() => setAsking(false)}>Keep</button></>
          : <button type="button" className="cm-link" onClick={() => setAsking(true)}>Delete</button>)}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  </div>)
}

// one top comment and its replies
function Thread({ articleId, root, hiddenAway, onTotal, onRootDeleted, announce }) {
  const { user } = useStore()
  const [loaded, setLoaded] = useState(root.replies) // replies fetched from the database, oldest first
  const [mine, setMine] = useState([])               // replies posted just now
  const [count, setCount] = useState(root.reply_count)
  const [shown, setShown] = useState(FIRST_REPLIES)
  const [target, setTarget] = useState(null)         // the comment being answered
  const [gone, setGone] = useState(root.deleted)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const head = loaded.slice(0, shown)
  const visible = [...head, ...mine.filter((m) => !head.some((x) => x.id === m.id))]
  const hidden = Math.max(0, count - visible.length)

  const viewMore = async () => {
    if (loaded.length > shown) return setShown(shown + MORE_REPLIES)
    setBusy(true); setError('')
    try {
      const page = await replyPage(root.id, loaded.at(-1)?.id || 0, MORE_REPLIES)
      setLoaded([...loaded, ...page.items]); setCount(page.count); setShown(shown + MORE_REPLIES)
    } catch (problem) { setError(problem.message) }
    setBusy(false)
  }
  const reply = async (body) => {
    const item = await postComment(articleId, body, target.id)
    setMine((m) => [...m, item]); setCount((n) => n + 1); setTarget(null); onTotal(1); announce('Reply posted.')
  }
  const remove = async (c) => {
    await deleteComment(c.id)
    onTotal(-1); announce('Comment deleted.')
    if (target?.id === c.id) setTarget(null)
    if (c.id === root.id) { setGone(true); if (!count) onRootDeleted(root.id); return }
    setLoaded((l) => l.filter((x) => x.id !== c.id)); setMine((m) => m.filter((x) => x.id !== c.id)); setCount(count - 1)
    if (gone && count === 1) onRootDeleted(root.id)
  }

  return (<li className="cm-thread" hidden={hiddenAway}>
    <Comment c={gone ? { ...root, deleted: true } : root} onReply={setTarget} onDelete={remove} />
    {(visible.length > 0 || count > 0 || target) && <div className="cm-replies">
      {visible.length > 0 && <ul>{visible.map((r) => <li key={r.id}><Comment c={r} onReply={setTarget} onDelete={remove} /></li>)}</ul>}
      <div className="cm-actions">
        {hidden > 0 && <button type="button" className="cm-link" disabled={busy} onClick={viewMore}>{busy ? 'Loading…' : `View more replies (${hidden})`}</button>}
        {shown > FIRST_REPLIES && visible.length > FIRST_REPLIES && <button type="button" className="cm-link" onClick={() => { setShown(FIRST_REPLIES); setMine([]) }}>View less</button>}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {target && (user
        ? <Composer key={target.id} autoFocus label={`Reply to ${target.name}`} button="Post reply" onSubmit={reply} onCancel={() => setTarget(null)} />
        : <SignInPrompt action="reply" />)}
    </div>}
  </li>)
}

// the signed-in member's photo, with a way to change it
function Photo() {
  const { user, uploadAvatar } = useStore()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true); setError('')
    try { await uploadAvatar(file) } catch (problem) { setError(problem.message) }
    setBusy(false)
  }
  return (<div className="cm-me">
    <Avatar name={user.name} src={user.avatar} />
    <span>Commenting as <strong>{user.role === 'admin' ? 'Hampas Pinas' : user.name === user.email ? 'Member' : user.name}</strong></span>
    <label className="cm-link">{busy ? 'Uploading…' : 'Change photo'}<input className="cm-file" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={pick} /></label>
    {error && <p className="error" role="alert">{error}</p>}
  </div>)
}

export default function Comments({ articleId }) {
  const { user } = useStore()
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [more, setMore] = useState(false)
  const [shown, setShown] = useState(FIRST_COMMENTS)
  const [state, setState] = useState('loading')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [version, setVersion] = useState(0) // a new number reloads the discussion
  const request = useRef(0)

  useEffect(() => {
    const mine = ++request.current
    setState('loading'); setError('')
    commentPage(articleId, null, FIRST_COMMENTS).then((page) => {
      if (mine !== request.current) return
      setList(page.items); setTotal(page.total); setMore(page.more); setShown(FIRST_COMMENTS); setState('ready')
    }).catch((problem) => { if (mine === request.current) { setError(problem.message); setState('error') } })
  }, [articleId, user?.id, user?.avatar, version])
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 4000); return () => clearTimeout(timer) }, [notice])

  const viewMore = async () => {
    if (list.length > shown) return setShown(shown + MORE_COMMENTS)
    const mine = request.current
    setBusy(true); setError('')
    try {
      const page = await commentPage(articleId, list.at(-1)?.id ?? null, MORE_COMMENTS)
      if (mine === request.current) { setList((l) => [...l, ...page.items]); setTotal(page.total); setMore(page.more); setShown(shown + MORE_COMMENTS) }
    } catch (problem) { setError(problem.message) }
    setBusy(false)
  }
  const post = async (body) => {
    const item = await postComment(articleId, body)
    setList((l) => [{ ...item, reply_count: 0, replies: [] }, ...l]); setShown((n) => n + 1); setTotal((n) => n + 1); setNotice('Comment posted.')
  }

  return (<div className="cm" id="comments" aria-labelledby="comments-title" role="region">
    <h2 id="comments-title">Comments{state === 'ready' && ` (${total})`}</h2>
    {user ? <><Photo /><Composer label="Write a comment" button="Post comment" onSubmit={post} /></> : <SignInPrompt action="comment and reply" />}
    <p className="cm-notice" role="status">{notice}</p>
    {state === 'loading' && <p className="cm-wait" role="status">Loading comments…</p>}
    {state === 'error' && <div role="alert"><p className="error">Comments could not be loaded: {error}</p><button type="button" className="cm-link" onClick={() => setVersion(version + 1)}>Try again</button></div>}
    {state === 'ready' && <>
      {!list.length && !more && <p className="none">No comments yet. Be the first to share your thoughts!</p>}
      {/* collapsed threads are only hidden, so their replies and drafts are kept */}
      <ul>{list.map((c, i) => <Thread key={c.id} articleId={articleId} root={c} hiddenAway={i >= shown} announce={setNotice}
        onTotal={(by) => setTotal((n) => n + by)} onRootDeleted={(id) => setList((l) => l.filter((x) => x.id !== id))} />)}</ul>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="cm-actions">
        {(more || list.length > shown) && <button type="button" className="cm-link" disabled={busy} onClick={viewMore}>{busy ? 'Loading…' : 'View more comments'}</button>}
        {shown > FIRST_COMMENTS && list.length > FIRST_COMMENTS && <button type="button" className="cm-link" onClick={() => setShown(FIRST_COMMENTS)}>View less</button>}
      </div>
    </>}
  </div>)
}
