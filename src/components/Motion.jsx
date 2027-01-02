import { useEffect, useRef, useState } from 'react'
import '../motion.css'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// opening: the name rises into place, then the curtain lifts. Once per visit, tap to skip.
export function Opening() {
  const [on, setOn] = useState(() => { try { return !calm() && !sessionStorage.getItem('hp-intro') } catch { return false } })
  useEffect(() => {
    if (!on) return
    const timer = setTimeout(() => { try { sessionStorage.setItem('hp-intro', '1') } catch { /* storage blocked */ } setOn(false) }, 2500)
    return () => clearTimeout(timer)
  }, [on])
  if (!on) return null
  return (<button type="button" className="mo-open" onClick={() => setOn(false)} aria-label="Skip intro">
    <span><b>HAMPAS</b></span><span><b>PINAS</b></span><i /><small>Philippine volleyball</small>
  </button>)
}

// a solid volleyball, shaded pixel by pixel: six faces of three raised panels each
const GOLD = [255, 196, 0], WHITE = [244, 244, 240], BLACK = [34, 36, 44]

function Sphere() {
  const ref = useRef(), tilt = useRef([0, 0])
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d'), S = c.width, R = S / 2 - 2
    const image = g.createImageData(S, S), data = image.data, pixels = []
    for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
      const x = (px - S / 2 + 0.5) / R, y = (py - S / 2 + 0.5) / R, r = Math.hypot(x, y), edge = (1 - r) * R
      if (edge <= 0) continue
      const z = Math.sqrt(1 - r * r) // the light stays put while the ball turns under it
      pixels.push({
        at: (py * S + px) * 4, z, x: x * 0.94 - y * 0.34, y: x * 0.34 + y * 0.94,
        light: 0.14 + 0.98 * Math.max(0, -0.48 * x - 0.6 * y + 0.64 * z),
        shine: Math.max(0, -0.265 * x - 0.331 * y + 0.906 * z) ** 36 * 110,
        rim: (1 - z) ** 3 * 100, alpha: Math.min(1, edge) * 255,
      })
    }
    let frame, seen = true
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
    watch.observe(c)
    const draw = (now) => {
      if (!calm()) frame = requestAnimationFrame(draw)
      if (!seen) return
      const yaw = now / 3200 + tilt.current[0] * 1.6, pitch = 0.45 + tilt.current[1]
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
      for (const p of pixels) {
        const oy = p.y * cp + p.z * sp, deep = p.z * cp - p.y * sp
        const ox = p.x * cy - deep * sy, oz = p.x * sy + deep * cy
        const ax = Math.abs(ox), ay = Math.abs(oy), az = Math.abs(oz)
        let u, v, dark = false
        if (ax >= ay && ax >= az) { u = oy / ax; v = oz / ax } else if (ay >= az) { u = oz / ay; v = ox / ay } else { u = ox / az; v = oy / az; dark = true }
        const su = Math.abs(u), d = Math.min(Math.abs(su - 1 / 3), 1 - su, 1 - Math.abs(v))
        const color = su > 1 / 3 ? GOLD : dark ? BLACK : WHITE
        const groove = d < 0.022 ? 0.28 : d < 0.13 ? 0.72 + (d - 0.022) * 2.6 : 1 // shading that puffs each panel
        const k = p.light * groove * (1 + Math.sin(ox * 170) * Math.sin(oy * 170) * Math.sin(oz * 170) * 0.09) // leather grain
        const shine = p.shine * groove
        data[p.at] = color[0] * k + shine + p.rim
        data[p.at + 1] = color[1] * k + shine + p.rim * 0.72
        data[p.at + 2] = color[2] * k + shine + p.rim * 0.2
        data[p.at + 3] = p.alpha
      }
      g.putImageData(image, 0, 0)
    }
    frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); watch.disconnect() }
  }, [])
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); tilt.current = [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5] }
  return (<div className="mo-ball" aria-hidden="true">
    <div className="mo-stage">
      <i className="mo-halo" /><i className="mo-ring" />
      <canvas ref={ref} className="mo-sphere" width="560" height="560" onPointerMove={move} />
      <i className="mo-ring front" />
      {['PVL', 'UAAP', 'NCAA'].map((league) => <span key={league} className="mo-chip">{league}</span>)}
    </div>
    <i className="mo-floor" />
  </div>)
}

export function Hero({ kicker, title, name, sub, children }) {
  return (<div className="mo-hero">
    <div className="mo-dust" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <b key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${9 + (i % 7)}s`, scale: `${0.5 + (i % 4) * 0.3}` }} />)}</div>
    <div className="mo-copy">
      <p className="mo-kicker">{kicker}</p>
      <h1><span>{title}</span><mark>{name}</mark></h1>
      <p>{sub}</p>
      <div className="cta">{children}</div>
    </div>
    <Sphere />
  </div>)
}

export function Marquee({ items }) {
  const row = items.filter(Boolean)
  return (<div className="mo-marquee" aria-hidden="true"><div>{[...row, ...row, ...row, ...row].map((t, i) => <span key={i}>{t}</span>)}</div></div>)
}

function Count({ to }) {
  const ref = useRef()
  const [n, setN] = useState(() => (calm() ? to : 0))
  useEffect(() => {
    if (calm()) { setN(to); return }
    let frame
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      seen.disconnect()
      const start = performance.now()
      const step = (now) => { const p = Math.max(0, Math.min(1, (now - start) / 1600)); setN(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) frame = requestAnimationFrame(step) }
      frame = requestAnimationFrame(step)
    })
    seen.observe(ref.current)
    return () => { seen.disconnect(); cancelAnimationFrame(frame) }
  }, [to])
  return <strong ref={ref}>{n}</strong>
}

export function Numbers({ items }) {
  return (<div className="mo-numbers">
    <p className="mo-kicker">Hampas Pinas in numbers</p>
    <dl>{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><Count to={value} /></dd></div>)}</dl>
  </div>)
}

// sections rise into view as you reach them
export function useReveal(key) {
  useEffect(() => {
    if (calm()) return
    const all = [...document.querySelectorAll('main > section:not(:first-child)')]
    const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.dataset.rv = 'in'; seen.unobserve(e.target) } }), { threshold: 0.08 })
    all.forEach((s) => { s.dataset.rv = 'wait'; seen.observe(s) })
    return () => { seen.disconnect(); all.forEach((s) => delete s.dataset.rv) }
  }, [key])
}
