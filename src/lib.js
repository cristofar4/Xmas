/* small helpers shared by every scene */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const seg = (u, a, b) => clamp((u - a) / (b - a))
export const lerp = (a, b, t) => a + (b - a) * t
export const TAU = Math.PI * 2
export const RAD = Math.PI / 180
export const io = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
export const out = t => 1 - Math.pow(1 - t, 3)
export const into = t => t * t * t
export const back = (t, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2)
export const elastic = t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 10 - 0.75) * TAU / 3.4) + 1
export const hump = (u, a, b, c, d) => seg(u, a, b) * (1 - seg(u, c, d))
export const $ = (s, el = document) => el.querySelector(s)
export const $$ = (s, el = document) => [...el.querySelectorAll(s)]
export const rand = seed => { const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const view = { w: 1, h: 1, sh: 1, tall: false, dpr: 1, k: 1 }
/* one number makes everything elastic: 1 on a laptop and on a normal phone, more on a big monitor, less on a tiny screen */
export function fit (w, h, sh = h) {
  const tall = h > w * 1.05; const e = document.documentElement; const c = e.classList; view.w = w; view.h = h; view.sh = sh; view.tall = tall
  view.k = tall ? clamp(Math.min(w / 400, sh / 790), 0.88, 1.5) : clamp(Math.min(w / 1440, h / 810), h < 500 ? 0.8 : 0.9, 1.9); e.style.fontSize = (16 * view.k).toFixed(3) + 'px'
  c.toggle('tall', tall); c.toggle('short', tall && w < 600 && sh < w * 1.9); c.toggle('pad', tall && w >= 600); c.toggle('low', !tall && sh < 500); c.toggle('squat', !tall && w < h * 1.5)
}
export const mouse = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, seen: false }

/* images: only fetched when a scene is close */
const cache = new Map()
export function img (name) {
  if (cache.has(name)) return cache.get(name)
  const i = new Image(); i.decoding = 'async'; i.ok = false
  i.load = () => { if (!i.src) i.src = `./img/${name}`; return i.done }
  i.done = new Promise(resolve => { i.onload = () => { i.ok = true; resolve(i) }; i.onerror = () => resolve(i) })
  cache.set(name, i)
  return i
}

/* a canvas that always matches the stage */
export const layers = new Set()
export function layer (parent, cls = '', max = 2, before = null) {
  const c = document.createElement('canvas'); c.className = 'layer ' + cls; c.setAttribute('aria-hidden', 'true')
  before ? parent.insertBefore(c, before) : parent.appendChild(c)
  const L = { c, x: c.getContext('2d'), w: 0, h: 0, k: 1, max }
  L.fit = () => {
    const w = view.w; const h = view.h; const k = Math.min(L.max, view.dpr)
    if (L.w === w && L.h === h && L.k === k) return
    L.w = w; L.h = h; L.k = k; c.width = Math.round(w * k); c.height = Math.round(h * k)
  }
  L.clear = () => { L.x.setTransform(1, 0, 0, 1, 0, 0); L.x.clearRect(0, 0, c.width, c.height); L.x.setTransform(L.k, 0, 0, L.k, 0, 0); return L.x }
  L.fit(); layers.add(L)
  return L
}

/* where a photo lands when it covers the stage. fx, fy = the point that must stay in view */
export function cover (iw, ih, fx = 0.5, fy = 0.5, zoom = 1, W = view.w, H = view.h) {
  const s = Math.max(W / iw, H / ih) * zoom; const w = iw * s; const h = ih * s
  return { x: clamp(W / 2 - fx * w, W - w, 0), y: clamp(H / 2 - fy * h, H - h, 0), w, h, s }
}
export const place = (el, b) => { el.style.width = b.w + 'px'; el.style.height = b.h + 'px'; el.style.transform = `translate3d(${b.x}px,${b.y}px,0)` }

/* pose track: [[u, pose], ...] blended with an ease */
export function track (keys, u, mix) {
  if (u <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    if (u <= keys[i][0]) { const t = seg(u, keys[i - 1][0], keys[i][0]); return keys[i - 1][1] === keys[i][1] ? keys[i][1] : mix(keys[i - 1][1], keys[i][1], io(t)) }
  }
  return keys[keys.length - 1][1]
}
export const show = (el, o, y = 0, extra = '') => { el.style.opacity = o; el.style.visibility = o > 0.004 ? '' : 'hidden'; el.style.transform = `translate3d(0,${y}px,0) ${extra}` }

/* split a heading into words so they can arrive one by one (kept readable for screen readers) */
export function words (el) {
  const t = el.textContent.trim(); el.setAttribute('aria-label', t); el.textContent = ''
  return t.split(/\s+/).map((w, i, a) => { const o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true'); const s = document.createElement('span'); s.textContent = w; o.append(s); el.append(o, i < a.length - 1 ? ' ' : ''); return s })
}
export const rise = (list, t, gap = 0.12) => list.forEach((s, i) => { const k = out(clamp(t * (1 + gap * list.length) - i * gap)); s.style.transform = `translate3d(0,${(1 - k) * 110}%,0)`; s.style.opacity = k > 0.01 ? 1 : 0 })
