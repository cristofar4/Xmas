/* The stage. Every scene is pinned; scrolling moves the story, not the page. */
import { clamp, view, mouse, layers, calm, io, lerp, fit } from './lib.js'

export const scenes = []
/* pages for people who asked their device for less motion */
let leaves = []; let leaf = null; let turning = false
let sy = 0; let last = 0; let vel = 0; let raf = 0; let forced = null
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none'
const probeS = probe.cloneNode(); probeS.style.height = '100vh'; probeS.style.height = '100svh'
/* fingers already glide, a mouse wheel does not */
const GRIP = matchMedia('(pointer: coarse)').matches ? 17 : 7.5
export const state = { t: 0, vel: 0, now: null, ticks: [], paused: false }

export function add (def) {
  const el = document.getElementById(def.id); const pin = el.querySelector('.pin')
  scenes.push({ over: 1, span: 2, ...def, el, pin, ready: false, on: false, api: null })
}
/* how sharp the drawings are. It only ever goes down, and only on a device that cannot keep up */
let sharp = 2; let load = 16; let tired = 0
/* where the reader is. It survives a turned phone and a resized window */
let aim = 0
const place = () => { const y = aim / view.h; const s = [...scenes].reverse().find(s => s.top <= y + 1e-6) || scenes[0]; return [s, (y - s.top) / s.len] }
export function measure () {
  const w = document.documentElement.clientWidth; const h = probe.offsetHeight || innerHeight; const sh = Math.min(h, probeS.offsetHeight || h)
  const dpr = Math.min(sharp, devicePixelRatio || 1); const same = w === view.w && h === view.h && sh === view.sh && dpr === view.dpr
  if (same && view.ready) return
  const spot = view.ready && (w !== view.w || h !== view.h) ? place() : null
  fit(w, h, sh); view.dpr = dpr; view.ready = true
  let y = 0
  for (const s of scenes) {
    s.len = view.tall && s.spanTall ? s.spanTall : s.span; s.top = y; y += s.len
    s.el.style.height = s.len * h + 'px'
  }
  document.documentElement.style.setProperty('--W', w + 'px'); document.documentElement.style.setProperty('--H', h + 'px'); document.documentElement.style.setProperty('--SH', sh + 'px')
  const end = document.getElementById('end'); if (end) end.style.height = h + 'px'
  leaves = scenes.flatMap(s => (s.leaves || [s.stop ?? 1]).map(u => s.top + u)); leaf = null
  layers.forEach(l => l.fit()); scenes.forEach(s => s.api && s.api.size && s.api.size())
  if (spot) { const to = (spot[0].top + spot[1] * spot[0].len) * h; if (forced !== null) forced = to; else { cancelAnimationFrame(gl); scrollTo(0, to); sy = aim = to } }
}
/* Some browsers shrink the page to make room for the keyboard. The scene keeps its size and slides up until the whole form shows */
let calmAfter = 0; let later = 0
const field = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'file' ? a : null }
function lift () {
  const root = document.documentElement; const room = root.clientHeight; const a = field(); const now = parseFloat(root.style.getPropertyValue('--lift')) || 0
  const need = () => Math.min((a.form || a).getBoundingClientRect().bottom + now + 16 * view.k - room, a.getBoundingClientRect().top + now - 72 * view.k)
  const up = a && room < view.sh - 90 ? Math.round(clamp(need(), 0, view.sh - room)) : 0; if (up !== now) root.style.setProperty('--lift', up + 'px')
}
function resized () {
  clearTimeout(later)
  if ((field() || performance.now() < calmAfter) && document.documentElement.clientWidth === view.w && matchMedia('(pointer: coarse)').matches) { lift(); if (!field()) later = setTimeout(resized, 500); return }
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
  if (forced !== null || ms > 400) return; load += (Math.min(ms, 120) - load) * 0.04; tired = load > 30 ? tired + ms : 0
  if (tired > 1600 && sharp > 1) { sharp = Math.max(1, Math.min(sharp, devicePixelRatio || 1) * 0.76); tired = -2500; load = 16; measure() }
}
export const quality = () => sharp
function frame (now) {
  raf = requestAnimationFrame(frame); care(now - last)
  step(Math.min(0.05, (now - last) / 1000 || 0.016)); last = now
}
export function step (dt) {
  state.t += calm ? dt * 0.4 : dt
  const target = aim = forced ?? scrollY; const before = sy
  if (calm && forced === null) return book(target, dt)
  sy = forced !== null ? target : sy + (target - sy) * (1 - Math.exp(-dt * GRIP))
  if (Math.abs(target - sy) < 0.3) sy = target
  vel += ((sy - before) / view.h / Math.max(dt, 0.001) - vel) * 0.2; state.vel = vel
  mouse.sx += (mouse.x - mouse.sx) * 0.08; mouse.sy += (mouse.y - mouse.sy) * 0.08
  play(dt)
}
function play (dt) {
  const y = sy / view.h; let now = null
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
function book (target, dt) {
  state.vel += ((target - raw) / view.h / Math.max(dt, 0.001) - state.vel) * 0.2; raw = target
  const y = target / view.h; const near = leaves.reduce((a, b) => Math.abs(b - y) < Math.abs(a - y) ? b : a, leaves[0])
  if (leaf === null) leaf = near; else if (near !== leaf && !turning) { turning = true; dark().classList.add('on'); setTimeout(() => { const q = scrollY / view.h; leaf = leaves.reduce((a, b) => Math.abs(b - q) < Math.abs(a - q) ? b : a, leaves[0]); setTimeout(() => { dark().classList.remove('on'); turning = false }, 90) }, 210) }
  sy = leaf * view.h; play(dt)
}
/* jump: glide when it is near. When it is far, the lights go out and come back on somewhere else */
export function goto (id, smooth = true) {
  const s = scenes.find(x => x.id === id); if (!s) return
  const y = Math.round((s.top + (s.stop ?? s.over)) * view.h)
  if (smooth && !calm && Math.abs(y - scrollY) < view.h * 4.2) glide(y); else cut(s, y)
}
let gl = 0; let veil = null
function dark () { if (!veil) { veil = document.createElement('div'); veil.id = 'dark'; document.body.append(veil); void veil.offsetWidth } return veil }
function glide (y) {
  cancelAnimationFrame(gl); const a = scrollY; const d = clamp(Math.abs(y - a) / view.h * 0.62, 0.7, 2.4) * 1000; const t0 = performance.now()
  const go = now => { const k = clamp((now - t0) / d); scrollTo(0, lerp(a, y, io(k))); if (k < 1) gl = requestAnimationFrame(go) }; gl = requestAnimationFrame(go)
}
async function cut (s, y) {
  cancelAnimationFrame(gl); dark().classList.add('on'); prepare(s); const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
  await wait(240); scrollTo(0, y); sy = y; await Promise.race([Promise.all([...s.pin.querySelectorAll('img')].map(i => i.decode().catch(() => 0))), wait(1400)]); await wait(80); if (!turning) veil.classList.remove('on')
}
;['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, () => cancelAnimationFrame(gl), { passive: true }))
export function start () {
  document.body.append(probe, probeS); measure()
  addEventListener('resize', resized); addEventListener('orientationchange', () => setTimeout(resized, 200))
  addEventListener('focusin', () => setTimeout(lift, 60)); addEventListener('focusout', () => { calmAfter = performance.now() + 700; setTimeout(lift, 60) })
  addEventListener('pointermove', e => { mouse.x = e.clientX / view.w; mouse.y = e.clientY / view.h; mouse.seen = e.pointerType === 'mouse' }, { passive: true })
  sy = scrollY; raf = requestAnimationFrame(frame)
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } })
}
/* used by the test scripts: show an exact moment */
export function seek (id, u, t) { const s = scenes.find(x => x.id === id); forced = (s.top + u) * view.h; if (t !== undefined) state.t = t; scenes.forEach(x => { if (Math.abs(x.top - s.top) < 6) prepare(x) }); step(0) }

/* reveals */
export const wipe = {
  circle: (cx, cy) => (s, r) => { const p = typeof cx === 'function' ? cx() : [cx, cy]; const R = Math.hypot(Math.max(p[0], 1 - p[0]) * view.w, Math.max(p[1], 1 - p[1]) * view.h); s.pin.style.clipPath = r >= 1 ? 'none' : `circle(${(r * r * R * 1.02).toFixed(1)}px at ${(p[0] * 100).toFixed(2)}% ${(p[1] * 100).toFixed(2)}%)` },
  fade: () => (s, r) => { s.pin.style.opacity = r >= 1 ? '' : r }
}
