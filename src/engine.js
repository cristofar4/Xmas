/* The stage. Every scene is pinned; scrolling moves the story, not the page. */
import { clamp, view, mouse, layers, calm, io, lerp, fit } from './lib.js'

export const scenes = []
/* The stops are the places where a picture is finished. One swipe goes from one stop to the next, however far apart they are in the story */
let stops = [0]; let marks = [0]
const along = (a, b, v) => { let i = 0; while (i < a.length - 2 && v > a[i + 1]) i++; return a.length < 2 ? b[0] : lerp(b[i], b[i + 1], clamp((v - a[i]) / (a[i + 1] - a[i]))) }
export const toStory = px => along(marks, stops, px)
export const toScroll = y => Math.round(along(stops, marks, y))
export const touch = matchMedia('(pointer: coarse)').matches
/* how many screens of scrolling lie between two stops: a fixed part, and a part for the length of the story in between */
const ROAD = [0.22, 0.2]
let leaf = null; let turning = false
/* everything here counts in story units: one unit is one screen of story */
let sy = 0; let speed = 0; let last = 0; let vel = 0; let raf = 0; let forced = null
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none'
const probeS = probe.cloneNode(); probeS.style.height = '100vh'; probeS.style.height = '100svh'
/* how tightly the story follows the page. It is a spring, so it starts softly and lands softly */
const GRIP = touch ? 8.5 : 9.5
export const state = { t: 0, vel: 0, now: null, ticks: [], paused: false }

export function add (def) {
  const el = document.getElementById(def.id); const pin = el.querySelector('.pin')
  scenes.push({ over: 1, span: 2, ...def, el, pin, ready: false, on: false, api: null })
}
/* how sharp the drawings are. It only ever goes down, and only on a device that cannot keep up */
let sharp = 2; let load = 16; let tired = 0
/* where the reader is. It survives a turned phone and a resized window */
let aim = 0
const place = () => { const y = aim; const s = [...scenes].reverse().find(s => s.top <= y + 1e-6) || scenes[0]; return [s, (y - s.top) / s.len] }
export function measure () {
  const w = document.documentElement.clientWidth; const h = probe.offsetHeight || innerHeight; const sh = Math.min(h, probeS.offsetHeight || h)
  const dpr = Math.min(sharp, devicePixelRatio || 1); const same = w === view.w && h === view.h && sh === view.sh && dpr === view.dpr
  if (same && view.ready) return
  const spot = view.ready && (w !== view.w || h !== view.h) ? place() : null
  fit(w, h, sh); view.dpr = dpr; view.ready = true
  let y = 0; for (const s of scenes) { s.len = view.tall && s.spanTall ? s.spanTall : s.span; s.top = y; y += s.len }
  stops = scenes.flatMap(s => (s.leaves || [s.stop ?? 1]).map(u => s.top + u)); marks = [0]; leaf = null
  for (let i = 1; i < stops.length; i++) marks.push(marks[i - 1] + Math.round(h * (ROAD[0] + ROAD[1] * (stops[i] - stops[i - 1]))))
  scenes.forEach((s, i) => { s.el.style.height = (i < scenes.length - 1 ? toScroll(scenes[i + 1].top) : marks[marks.length - 1]) - toScroll(s.top) + 'px' })
  document.documentElement.style.setProperty('--W', w + 'px'); document.documentElement.style.setProperty('--H', h + 'px'); document.documentElement.style.setProperty('--SH', sh + 'px')
  const end = document.getElementById('end'); if (end) end.style.height = h + 'px'
  layers.forEach(l => l.fit()); scenes.forEach(s => s.api && s.api.size && s.api.size())
  if (spot) { const to = spot[0].top + spot[1] * spot[0].len; if (forced !== null) forced = to; else { halt(); scrollTo(0, toScroll(to)); sy = aim = to; speed = 0 } }
}
/* Some browsers shrink the page to make room for the keyboard. The scene keeps its size and slides up until the whole form shows */
let calmAfter = 0; let later = 0
const field = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'file' && a.closest('.pin') ? a : null }
const typing = () => field() || performance.now() < calmAfter
function lift () {
  const root = document.documentElement; const room = root.clientHeight; const a = field(); const now = parseFloat(root.style.getPropertyValue('--lift')) || 0
  // measured from the scene, not from the screen, because the scene may still be sliding
  const need = () => { const zero = a.closest('.pin').getBoundingClientRect().top; return Math.min((a.form || a).getBoundingClientRect().bottom - zero + 16 * view.k - room, a.getBoundingClientRect().top - zero - 72 * view.k) }
  const up = a && room < view.sh - 90 ? Math.round(clamp(need(), 0, view.sh - room)) : 0; if (up !== now) root.style.setProperty('--lift', up + 'px')
}
function resized () {
  clearTimeout(later)
  if (typing() && document.documentElement.clientWidth === view.w && matchMedia('(pointer: coarse)').matches) { lift(); if (!field()) later = setTimeout(resized, 500); return }
  lift(); measure()
}
const prepare = s => {
  if (s.ready) return; s.ready = true
  s.pin.querySelectorAll('img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); i.decode().catch(() => 0) })
  s.api = s.build(s.pin, s) || {}
  layers.forEach(l => l.fit()); s.api.size && s.api.size()
}
export const prepareScene = id => { const s = scenes.find(x => x.id === id); prepare(s); return s }

/* build the coming chapters in quiet moments, so nothing has to be built in the middle of a scroll */
export function warm () {
  if (navigator.connection && navigator.connection.saveData) return
  const idle = window.requestIdleCallback || (f => setTimeout(f, 120)); let i = 0
  const next = () => { while (i < scenes.length && scenes[i].ready) i++; if (i >= scenes.length) return; if (Math.abs(state.vel) < 0.04) prepare(scenes[i]); setTimeout(() => idle(next, { timeout: 4000 }), 240) }
  setTimeout(next, 1100)
}
function care (ms) {
  if (forced !== null || ms > 400 || typing()) return; load += (Math.min(ms, 120) - load) * 0.04; tired = load > 30 ? tired + ms : 0
  if (tired > 1600 && sharp > 1) { sharp = Math.max(1, Math.min(sharp, devicePixelRatio || 1) * 0.76); tired = -2500; load = 16; measure() }
}
export const quality = () => sharp
function frame (now) {
  raf = requestAnimationFrame(frame); care(now - last); drive(now)
  step(Math.min(0.05, (now - last) / 1000 || 0.016)); last = now
}
export function step (dt) {
  state.t += calm ? dt * 0.4 : dt
  const target = aim = forced ?? toStory(scrollY); const before = sy
  if (calm && forced === null) return book(dt)
  if (forced !== null) sy = target; else { const x = sy - target; const q = (speed + GRIP * x) * dt; const e = Math.exp(-GRIP * dt); speed = (speed - GRIP * q) * e; sy = target + (x + q) * e; if (Math.abs(target - sy) < 4e-4 && Math.abs(speed) < 0.01) { sy = target; speed = 0 } }
  vel += ((sy - before) / Math.max(dt, 0.001) - vel) * 0.2; state.vel = vel
  mouse.sx += (mouse.x - mouse.sx) * 0.08; mouse.sy += (mouse.y - mouse.sy) * 0.08
  play(dt)
}
function play (dt) {
  const y = sy; let now = null
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i]; const n = scenes[i + 1]; const u = y - s.top; const end = n ? s.len + n.over : 1e9
    if (u > -1.4 && u < end + 0.6) prepare(s)
    const on = (u > 0 || i === 0) && u < end
    if (on !== s.on) {
      s.on = on; s.pin.classList.toggle('on', on); s.pin.inert = !on
      if (s.api) { on ? s.api.enter && s.api.enter() : s.api.leave && s.api.leave() }
    }
    if (!on || !s.api) continue
    const r = i === 0 ? 1 : clamp(u / s.over)
    s.reveal && i && s.reveal(s, r)
    s.api.update(u, state.t, dt, r)
    if (u >= s.over * 0.55 || i === 0) now = s
  }
  if (now && now !== state.now) { state.now = now; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = now.bar || '#17100e'; document.dispatchEvent(new CustomEvent('scene', { detail: now })) }
  for (const f of state.ticks) f(state.t, dt)
}
/* less motion: the story becomes a picture book. Scrolling turns the page, and a page never moves */
let raw = 0
const nearest = () => { const y = scrollY; let b = 0; marks.forEach((m, i) => { if (Math.abs(m - y) < Math.abs(marks[b] - y)) b = i }); return stops[b] }
function book (dt) {
  state.vel += ((aim - raw) / Math.max(dt, 0.001) - state.vel) * 0.2; raw = aim; const near = nearest()
  if (leaf === null) leaf = near; else if (near !== leaf && !turning) { turning = true; dark().classList.add('on'); setTimeout(() => { leaf = nearest(); setTimeout(() => { dark().classList.remove('on'); turning = false }, 90) }, 210) }
  sy = leaf; play(dt)
}
/* jump: glide when it is near. When it is far, the lights go out and come back on somewhere else */
export function goto (id, smooth = true) {
  const s = scenes.find(x => x.id === id); if (!s) return
  const want = s.top + (s.stop ?? s.over); const y = stops.reduce((a, b) => Math.abs(b - want) < Math.abs(a - want) ? b : a)
  if (smooth && !calm && Math.abs(y - aim) < 4.2) glide(y); else cut(s, y)
}
let gl = 0; let going = null; let veil = null
const root = document.documentElement
function dark () { if (!veil) { veil = document.createElement('div'); veil.id = 'dark'; document.body.append(veil); void veil.offsetWidth } return veil }
function halt () { if (!gl) return; cancelAnimationFrame(gl); gl = 0; going = null }
function glide (to, secs, ease = io) {
  cancelAnimationFrame(gl); going = to; const a = toStory(scrollY); const d = (secs || clamp(Math.abs(to - a) * 0.62, 0.7, 2.4)) * 1000; const t0 = performance.now()
  const go = now => { const k = clamp((now - t0) / d); scrollTo(0, toScroll(lerp(a, to, ease(k)))); if (k < 1) gl = requestAnimationFrame(go); else { halt(); if (rolling) rolling = now + hold() } }; gl = requestAnimationFrame(go)
}
async function cut (s, y) {
  halt(); dark().classList.add('on'); prepare(s); const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
  await wait(240); scrollTo(0, toScroll(y)); sy = aim = y; speed = 0; await Promise.race([Promise.all([...s.pin.querySelectorAll('img')].map(i => i.decode().catch(() => 0))), wait(1400)]); await wait(80); if (!turning) veil.classList.remove('on')
}
/* one stop forward or back */
const beside = (here, d) => d > 0 ? stops.find(s => s > here + 0.03) : stops.filter(s => s < here - 0.03).pop()
export function turn (d) {
  const here = going ?? aim; const to = beside(here, d); if (to === undefined) return false
  if (calm) scrollTo(0, toScroll(to)); else glide(to, clamp(0.6 + Math.abs(to - here) * 0.45, 0.85, 1.9)); return true
}
/* let it play: the story turns its own pages until somebody touches it */
let rolling = 0
const hold = () => { const s = state.now; return ((s && s.hold) || 2.4) * 1000 }
export const roll = on => { if (!!rolling === on) return; rolling = on ? performance.now() + 60 : 0; document.dispatchEvent(new CustomEvent('roll', { detail: on })) }
/* a wheel can stop anywhere. If it nearly reached the next stop, the last bit goes by itself */
let wheelAt = 0; let way = 0
function drive (now) {
  if (root.classList.contains('held')) { if (rolling) rolling = now + 1200; return }
  if (gl) return
  if (rolling && now > rolling) { if (turn(1)) { if (calm) rolling = now + hold() + 600 } else roll(false); return }
  if (!wheelAt || now - wheelAt < 240) return
  wheelAt = 0; const i = way > 0 ? stops.findIndex(s => s > aim + 0.004) : stops.length - 1 - [...stops].reverse().findIndex(s => s < aim - 0.004); const a = stops[i]; const b = stops[i - way]
  if (a !== undefined && b !== undefined && Math.abs(a - aim) < Math.abs(a - b) * 0.42) glide(a, clamp(Math.abs(a - aim) * 1.1, 0.5, 1))
}
addEventListener('wheel', e => { if (!e.ctrlKey && e.deltaY) { wheelAt = performance.now(); way = Math.sign(e.deltaY) } }, { passive: true })
addEventListener('wheel', () => { roll(false); halt() }, { passive: true }); addEventListener('pointerdown', () => roll(false), { passive: true })
/* The finger. The story follows it to the next stop and never past it, so any swipe, short or long, is exactly one picture. Holding still pauses */
if (touch) {
  let f = null
  const settle = (to, secs) => glide(to, secs, k => 1 - Math.pow(1 - k, 2.4))
  addEventListener('touchstart', e => {
    if (f || e.touches.length > 1 || calm || field() || root.classList.contains('held') || (window.visualViewport && visualViewport.scale > 1.05) || (e.target.closest && e.target.closest('dialog'))) { if (f) { settle(f.base, 0.6); f = null } return }
    const p = e.touches[0]; const at = toStory(scrollY); f = { x: p.clientX, y: p.clientY, at, base: going ?? stops.reduce((a, b) => Math.abs(b - at) < Math.abs(a - at) ? b : a), on: false, trail: [[performance.now(), p.clientY]] }; halt()
  }, { passive: true })
  addEventListener('touchmove', e => {
    if (!f) return; const p = e.touches[0]; const dx = f.x - p.clientX; let dy = f.y - p.clientY
    if (!f.on) { if (Math.hypot(dx, dy) < 8) return; if (Math.abs(dx) > Math.abs(dy)) { if (Math.abs(f.at - f.base) > 0.01) settle(f.base, 0.6); f = null; return } f.on = true }
    f.trail.push([performance.now(), p.clientY]); if (f.trail.length > 6) f.trail.shift()
    const d = Math.sign(dy); dy = Math.abs(dy); const to = beside(f.base, d); if (to === undefined) return
    scrollTo(0, toScroll(lerp(f.at, to, Math.min(0.92, dy / (view.sh * 0.6)))))
  }, { passive: true })
  const end = e => {
    if (!f) return; const g = f; f = null; if (!g.on) { if (Math.abs(g.at - g.base) > 0.01) settle(g.base, 0.7); return }
    const [t0, y0] = g.trail[0]; const [t1, y1] = g.trail[g.trail.length - 1]; const speed = t1 > t0 && performance.now() - t1 < 90 ? (y0 - y1) / (t1 - t0) : 0; const dy = g.y - y1; const d = Math.sign(dy)
    const back = speed * d < -0.12 || (Math.abs(dy) < 16 && Math.abs(speed) < 0.15) || e.type === 'touchcancel'; const to = back ? g.base : beside(g.base, d) ?? g.base; const rest = Math.abs(to - toStory(scrollY)); settle(to, clamp(0.55 + rest * 0.62, 0.7, 2.2))
  }
  addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', end, { passive: true })
}
/* one key, one stop */
addEventListener('keydown', e => {
  roll(false); const el = e.target; if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || root.classList.contains('held') || (el.closest && el.closest('input,textarea,select,dialog'))) return
  if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); return goto(scenes[e.key === 'Home' ? 0 : scenes.length - 1].id) }
  if (e.key === ' ' && el.closest && el.closest('button,a')) return
  const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (d) { e.preventDefault(); turn(d) }
})
export function start () {
  document.body.append(probe, probeS); measure()
  addEventListener('resize', resized); addEventListener('orientationchange', () => setTimeout(resized, 200))
  addEventListener('focusin', () => setTimeout(lift, 60)); addEventListener('focusout', () => { calmAfter = performance.now() + 700; setTimeout(lift, 60) })
  addEventListener('pointermove', e => { mouse.x = e.clientX / view.w; mouse.y = e.clientY / view.h; mouse.seen = e.pointerType === 'mouse' }, { passive: true })
  sy = aim = toStory(scrollY); raf = requestAnimationFrame(frame)
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } })
}
/* used by the test scripts: show an exact moment */
export function seek (id, u, t) { const s = scenes.find(x => x.id === id); forced = s.top + u; if (t !== undefined) state.t = t; scenes.forEach(x => { if (Math.abs(x.top - s.top) < 6) prepare(x) }); step(0) }

/* used by the test scripts: scroll the real page to a moment, stop or not */
export function visit (id, u) { const s = scenes.find(x => x.id === id); scrollTo(0, toScroll(s.top + u)) }
export const where = () => { const s = scenes.filter(s => s.top + 0.55 <= aim).pop() || scenes[0]; return [s.id, +(aim - s.top).toFixed(3)] }

/* reveals */
export const wipe = {
  circle: (cx, cy) => (s, r) => { const p = typeof cx === 'function' ? cx() : [cx, cy]; const R = Math.hypot(Math.max(p[0], 1 - p[0]) * view.w, Math.max(p[1], 1 - p[1]) * view.h); s.pin.style.clipPath = r >= 1 ? 'none' : `circle(${(r * r * R * 1.02).toFixed(1)}px at ${(p[0] * 100).toFixed(2)}% ${(p[1] * 100).toFixed(2)}%)` },
  fade: () => (s, r) => { s.pin.style.opacity = r >= 1 ? '' : r }
}
