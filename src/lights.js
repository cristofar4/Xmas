/* The menu is a string of Christmas lights. One real bulb, sixteen chapters. */
import { $, img, clamp, lerp, io, back, hump, rand, calm, view, mouse } from './lib.js'
import { scenes, state, goto, roll, touch } from './engine.js'
import { sound, music } from './audio.js'

export const sheet = img('bulb.webp')
const BW = 149; const BH = 300; const made = new Map()
const memo = (k, f) => { if (!made.has(k)) made.set(k, f()); return made.get(k) }
/* glass of any colour, asleep or lit, all from the one photograph */
const glass = (col, lit) => memo(col + lit, () => {
  const c = document.createElement('canvas'); c.width = BW * 0.6; c.height = BH * 0.6; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.scale(0.6, 0.6)
  g.drawImage(sheet, BW, 0, BW, BH, 0, 0, BW, BH); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, BW, BH)
  if (lit) { g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(75, 222, 0, 75, 222, 96); r.addColorStop(0, 'rgba(255,250,235,.95)'); r.addColorStop(0.35, 'rgba(255,240,215,.5)'); r.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = r; g.fillRect(0, 0, BW, BH) } else { g.fillStyle = 'rgb(168,160,172)'; g.fillRect(0, 0, BW, BH) }
  g.globalCompositeOperation = 'destination-in'; g.drawImage(sheet, BW, 0, BW, BH, 0, 0, BW, BH); g.globalCompositeOperation = 'source-over'; g.drawImage(sheet, 0, 0, BW, BH, 0, 0, BW, BH); return c
})
const glow = col => memo('g' + col, () => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); const r = g.createRadialGradient(48, 48, 0, 48, 48, 48); r.addColorStop(0, col); r.addColorStop(0.28, col + '88'); r.addColorStop(0.6, col + '26'); r.addColorStop(1, col + '00'); g.fillStyle = r; g.fillRect(0, 0, 96, 96); return c })
export function bulb (g, x, y, a, h, col, lit, boost = 1) {
  if (!sheet.ok) return; const w = h * BW / BH; g.save(); g.translate(x, y); g.rotate(a)
  if (lit > 0.01) { g.globalAlpha = Math.min(1, lit * boost * 0.62); const R = h * 2.1; g.drawImage(glow(col), -R / 2, h * 0.73 - R / 2, R, R) }
  g.globalAlpha = 1; g.drawImage(glass(col, false), -w / 2, -h * 0.03, w, h); if (lit > 0.01) { g.globalAlpha = Math.min(1, lit); g.drawImage(glass(col, true), -w / 2, -h * 0.03, w, h) } g.restore()
}
export function wire (g, pts) {
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const e = pts[pts.length - 1]; g.lineTo(e[0], e[1]) }
  g.lineCap = g.lineJoin = 'round'; path(); g.lineWidth = 2.6 * view.k; g.strokeStyle = '#0d2b1f'; g.stroke(); g.save(); g.translate(0, -0.5); path(); g.lineWidth = 0.9 * view.k; g.strokeStyle = 'rgba(120,190,155,.8)'; g.stroke(); g.restore()
}
/* where the string hangs: four swags from the left edge to the switch */
export const hang = (W, tall, sag = [0, 0, 0, 0]) => { const x1 = W - (tall ? 52 : 74) * view.k; const top = (tall ? 4 : 6) * view.k; const d = (tall ? 8 : 15) * view.k; return q => { const s = Math.min(3, Math.floor(q * 4)); const f = q * 4 - s; return [lerp(-6, x1, q), top + 4 * f * (1 - f) * d * (1 + sag[s])] } }
export const high = tall => (tall ? 27 : 40) * view.k
const at = i => (i + 0.9) / (scenes.length + 0.4)
const STEPS = 64
export const colours = () => scenes.map(s => s.glow || s.color)

export function lights () {
  const nav = document.createElement('nav'); nav.id = 'lights'; nav.setAttribute('aria-label', 'Chapters'); nav.innerHTML = '<canvas aria-hidden="true"></canvas><div class="hooks"></div><button class="all" aria-haspopup="dialog"></button><button class="bell" aria-pressed="false" aria-label="Sound"><svg viewBox="0 0 28 28" aria-hidden="true"><g class="b"><path d="M14 4.6V3M14 4.6c-4 0-6.6 2.9-6.6 6.9 0 5-1.9 6.2-2.7 7.8h18.6c-.8-1.6-2.7-2.8-2.7-7.8 0-4-2.6-6.9-6.6-6.9z"/><path class="c" d="M11.4 22.2a2.8 2.8 0 0 0 5.2 0"/></g><path class="x" d="M5 4.6l18.6 19.6"/><path class="r" d="M24.4 6.2c1 1.4 1.5 3 1.5 4.8M3.6 6.2c-1 1.4-1.5 3-1.5 4.8"/></svg></button><p class="tip" role="status"></p>'
  document.body.insertBefore(nav, $('#story')); const c = $('canvas', nav); const g = c.getContext('2d'); const hooks = $('.hooks', nav); const all = $('.all', nav); const bell = $('.bell', nav); const tip = $('.tip', nav); const col = colours(); const n = scenes.length
  const B = scenes.map(() => ({ a: 0, v: 0, lit: 0, on: false, since: -9, size: 1, hover: 0 })); const S = Array.from({ length: 4 }, () => ({ y: 0, v: 0 })); let now = 0; let W = 0; let H = 0; let K = 1; let show = -1; let hinted = false; let hint = false; let px = 0; let py = 999
  const dots = scenes.map((s, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', `Chapter ${i + 1}: ${s.name}`); b.innerHTML = `<span>${s.name}</span>`; b.onclick = () => goto(s.id); b.onpointerenter = b.onfocus = () => { B[i].hover = 1; B[i].v += (rand(i) - 0.5) * 5 }; b.onpointerleave = b.onblur = () => { B[i].hover = 0 }; hooks.append(b); return b })
  const deep = () => Math.round((view.tall ? 82 : 116) * view.k)
  const fit = () => { W = view.w; H = deep(); K = Math.min(3, devicePixelRatio || 1); c.width = W * K; c.height = H * K; c.style.height = H + 'px'; const P = hang(W, view.tall); dots.forEach((b, i) => { const p = P(at(i)); const w = (W - 74 * view.k) / n; b.style.left = p[0] - w / 2 + 'px'; b.style.width = w + 'px'; const s = b.firstElementChild; s.style.setProperty('--x', '0px'); const r = s.offsetWidth / 2 + 10; s.style.setProperty('--x', Math.max(0, r - p[0]) - Math.max(0, p[0] + r - W) + 'px') }) }
  const say = (text, ms = 4600, by = false) => { tip.textContent = text; tip.classList.toggle('by', by); tip.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => tip.classList.remove('on'), ms) }
  document.addEventListener('scene', e => { now = scenes.indexOf(e.detail); if (now < 0) return; dots.forEach((b, i) => i === now ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); all.setAttribute('aria-label', `Chapters. You are at ${scenes[now].name}.`); for (let i = 0; i <= now; i++) if (!B[i].on) { B[i].on = true; B[i].since = state.t + (now - i > 3 ? i * 0.03 : 0) } B[now].v += 2.4; if (now !== 1 && hint) { hint = false; tip.classList.remove('on') } if (now === 1 && !hinted) setTimeout(() => { if (now !== 1 || hinted) return; hinted = hint = true; say(view.tall ? 'Every light is a chapter. Tap them.' : 'Every light is a chapter.') }, 500) })
  bell.onclick = () => { hint = false; const on = sound(); bell.setAttribute('aria-pressed', on); bell.setAttribute('aria-label', on ? 'Sound is on' : 'Sound'); nav.classList.toggle('loud', on); say(on ? 'It’s a music box. Scroll to wind it up.' : 'Silent night, then.', on ? 5200 : 2200, true) }
  addEventListener('pointermove', e => { if (Math.max(e.clientY, py) < 100 * view.k && e.pointerType === 'mouse') { const d = e.clientX - px; const P = hang(W, view.tall); B.forEach((b, i) => { const x = P(at(i))[0]; const f = 1 - Math.abs(x - e.clientX) / 46 / view.k; if (f > 0) b.v += clamp(d, -40, 40) * f * 0.16 }) } px = e.clientX; py = e.clientY }, { passive: true })
  document.addEventListener('roll', e => { hint = false; hinted = true; e.detail ? say(touch ? 'Sit back. A touch takes over.' : 'Sit back. Scroll to take over.', 4200, true) : say('Your turn.', 1600, true) })
  const list = chapters(col, B, () => now); all.onclick = list.open; let ready = false
  const tick = (t, dt) => {
    if (W !== view.w || H !== deep()) fit(); if (!ready) { ready = true; show = t } void mouse
    const v = clamp(state.vel, -7, 7); const party = scenes[now] && scenes[now].id === 'fin'
    if (!calm) { S.forEach((s, i) => { s.v += (-130 * s.y - 7.5 * s.v - v * (i % 2 ? 5.5 : 4)) * dt; s.y = clamp(s.y + s.v * dt, -0.9, 1.1) }); B.forEach((b, i) => { b.v += (-74 * b.a - 3.3 * b.v + v * 5.5 * Math.sin(i * 2.4 + 0.8) + Math.sin(t * 0.8 + i * 0.9) * 0.9) * dt; b.a = clamp(b.a + b.v * dt, -1, 1) }) }
    g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; const P = hang(W, view.tall, S.map(s => s.y)); const pts = []; for (let i = 0; i <= STEPS; i++) pts.push(P(i / STEPS * 0.9999)); const e = pts[STEPS]; pts.push([e[0] + 8, e[1] + 5]); wire(g, pts)
    const h0 = high(view.tall)
    B.forEach((b, i) => {
      const k = t - b.since; const first = b.on && k >= 0 ? (k < 0.5 ? (Math.sin(k * 60) > 0.1 ? 0.9 : 0.15) : 1) : 0; const chase = hump(t - show, i * 0.035, i * 0.035 + 0.08, i * 0.035 + 0.3, i * 0.035 + 0.6); const twinkle = party ? 0.45 + 0.55 * (Math.sin(t * 5 - i * 0.8) > 0 ? 1 : 0.1) : 1
      const want = Math.max(b.on ? first * (i === now ? 1 : 0.82) * twinkle : 0, chase, b.hover); b.lit += (want - b.lit) * Math.min(1, dt * (want > b.lit ? 26 : 9)); b.size += ((i === now ? 1.36 : b.hover ? 1.2 : 1) - b.size) * Math.min(1, dt * 9); const p = P(at(i)); bulb(g, p[0], p[1], b.a, h0 * b.size, col[i], b.lit, i === now ? 1.25 + Math.sin(t * 3) * 0.08 : 0.85)
      if (b.hover || dots[i].matches(':focus-visible')) dots[i].firstElementChild.style.rotate = (b.a * 26).toFixed(1) + 'deg'
    })
    music(t, dt)
  }
  state.ticks.push(tick); return { nav, say }
}

/* on a phone the string comes down like a curtain of lights */
function chapters (col, B, where) {
  const d = document.createElement('dialog'); d.id = 'chapters'; d.setAttribute('aria-label', 'Chapters'); d.innerHTML = '<canvas aria-hidden="true"></canvas><ol></ol><div class="foot"><button class="btn roll"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.2 3.9v12.2a.9.9 0 0 0 1.4.75l9-6.1a.9.9 0 0 0 0-1.5l-9-6.1a.9.9 0 0 0-1.4.75z"/></svg>Let it play</button><button class="btn shut">Back to the story</button></div>'
  document.body.append(d); const c = $('canvas', d); const g = c.getContext('2d'); const ol = $('ol', d); let t0 = 0; let tick = null; let spots = []
  const half = Math.ceil(scenes.length / 2); ol.style.setProperty('--n', half); scenes.forEach(s => { const li = document.createElement('li'); const b = document.createElement('button'); b.textContent = s.name; b.onclick = () => { close(); goto(s.id) }; li.append(b); ol.append(li) })
  const stop = () => { if (tick) { state.ticks.splice(state.ticks.indexOf(tick), 1); tick = null } document.documentElement.classList.remove('held') }
  const close = () => d.close(); d.addEventListener('close', stop); $('.shut', d).onclick = close; $('.roll', d).onclick = () => { close(); roll(true) }; d.addEventListener('click', e => { if (e.target === d) close() })
  const open = () => {
    d.showModal(); document.documentElement.classList.add('held'); const k = Math.min(2.5, devicePixelRatio || 1); const W = innerWidth; const H = innerHeight; c.width = W * k; c.height = H * k; t0 = state.t; const buttons = [...ol.querySelectorAll('button')]; buttons.forEach((b, i) => i === where() ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); spots = buttons.map(b => { const r = b.getBoundingClientRect(); return [r.left + 20, r.top + r.height / 2] }); (buttons[where()] || buttons[0]).focus({ preventScroll: true })
    const h = Math.min(46, (spots[1][1] - spots[0][1]) * 0.78)
    tick = t => {
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; const P = spots.map((p, i) => { const q = calm ? 1 : back(clamp((t - t0 - (i % half) * 0.02) / 0.62), 1.3); return [p[0] + Math.sin(t * 0.9 + p[1] * 0.012) * 2.4, lerp(-70 - (half - i % half) * 12, p[1] - h * 0.5, q)] })
      for (const s of [0, half]) { const q = P.slice(s, s + half); if (q.length) wire(g, [[q[0][0] + 2, -20], ...q.flatMap(([x, y], i) => [[x + (i % 2 ? 5 : -5), y - h * 0.45], [x, y]])]) }
      P.forEach((p, i) => { const sw = calm ? 0 : Math.sin(t * 6.4 + i) * Math.exp(-(t - t0) * 1.9) * 0.6; bulb(g, p[0], p[1], (i % 2 ? 0.14 : -0.14) + sw + Math.sin(t * 1.1 + i) * 0.03, h * (i === where() ? 1.14 : 1), col[i], B[i].on ? 1 : 0, i === where() ? 1.3 : 0.8) })
    }
    state.ticks.push(tick)
  }
  return { open, close }
}

/* the loader: the same string, straight out of the box it was thrown into last January */
export function untangle (root) {
  const c = $('canvas', root); const g = c.getContext('2d'); const num = $('b', root); const W = document.documentElement.clientWidth; const H = innerHeight; const k = Math.min(2, devicePixelRatio || 1); const tall = H > W * 1.05; c.width = W * k; c.height = H * k; const P = hang(W, tall); const col = colours(); const n = scenes.length; const R = Math.min(W * 0.32, H * 0.2)
  const knot = (q, t) => { const a = q * Math.PI * 2 * 4.7; const w = calm ? 0 : t * 0.35; return [W / 2 + R * (Math.sin(a + 0.6 + w * 0.3) * 0.62 + Math.sin(a * 2.3 + 1.7) * 0.34 + Math.sin(a * 3.7) * 0.13), H * 0.44 + R * (Math.cos(a * 1.3 - w * 0.2) * 0.52 + Math.sin(a * 2.9 + 0.4) * 0.34 + Math.cos(a * 4.1 + 2) * 0.16)] }
  let want = 0; let p = 0; let raf = 0; let last = performance.now(); let t = 0; let over
  const done = new Promise(resolve => { over = resolve })
  const pos = q => { const e = io(clamp(p * 1.7 - (1 - q) * 0.7)); const a = knot(q, t); const b = P(Math.min(0.9999, q)); const arc = Math.sin(Math.PI * e) * R * 0.5; return [lerp(a[0], b[0], e) + arc * Math.sin(q * 9), lerp(a[1], b[1], e) + arc * 0.5 * Math.cos(q * 7), e] }
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; p = Math.min(want, p + dt / (calm ? 0.3 : 1.35)); num.textContent = Math.round(p * 100) + '%'
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; const pts = []; for (let i = 0; i <= 190; i++) pts.push(pos(i / 190)); wire(g, pts)
    for (let i = 0; i < n; i++) { const q = at(i); const a = pos(q); const b = pos(q + 0.004); const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); bulb(g, a[0], a[1], lerp(ang + Math.sin(i * 3) * 0.9, 0, a[2]), high(tall) * lerp(1.25, 1, a[2]), col[i], a[2] > 0.97 ? 0.9 : 0.12 + 0.1 * Math.sin(t * 7 + i * 2), 0.8) }
    if (p >= 1) { over(); return } raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame); void raf
  return { set: v => { want = Math.max(want, clamp(v)) }, done }
}
