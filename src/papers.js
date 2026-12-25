/* Wallpapers. Each one is painted from the real photographs at whatever size is asked for. */
import { img, cover, TAU, rand } from './lib.js'
import * as Norm from './norm.js'
import * as Itsy from './itsy.js'
import { dial, trio } from './scenes/dawn.js'
import { plan, himself } from './scenes/wall.js'
import { wall } from './doodles.js'

const P = Norm.POSES
const photo = (g, n, W, H, fx, fy, zoom = 1) => { const i = img(n); if (!i.ok) return null; const b = cover(i.naturalWidth, i.naturalHeight, fx, fy, zoom, W, H); g.drawImage(i, b.x, b.y, b.w, b.h); return b }
const plans = new Map(); let spare
/* some things are rubbed out as they are drawn, so they need a sheet of their own */
const sheet = (g, W, H, f) => { spare = spare || document.createElement('canvas'); if (spare.width !== W || spare.height !== H) { spare.width = W; spare.height = H } const c = spare.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); f(c); g.drawImage(spare, 0, 0) }

export const PAPERS = [
  { id: 'wall', name: 'Things that happened', from: 'Norm', says: 'Nothing to report.', dark: true, thumb: 'wall.webp', need: ['wall.webp'], draw (g, W, H, t, still) {
    photo(g, 'wall.webp', W, H, 0.42, 0.45); const land = W > H; const key = W + 'x' + H; if (!plans.has(key)) plans.set(key, land ? plan(W, H, { x: W * 0.6, y: H * 1.02, h: H * 1.1, solid: [{ x: 0, y: H * 0.56, w: W * 0.4, h: H }], top: H * 0.03, fill: 0.56, pad: H * 0.01 }) : plan(W, H, { x: W * 0.5, y: H * 0.98, h: W * 1.62, solid: [{ x: 0, y: 0, w: W, h: H * 0.31 }, { x: 0, y: H * 0.86, w: W, h: H }], fill: 0.56, pad: W * 0.012 }))
    const p = plans.get(key); sheet(g, W, H, c => { himself(c, p.him, t); wall(c, p.list, t, 1, { still, w: 3.1 }) })
  } },
  { id: 'pug', name: 'Hat for sale', from: 'Pug', says: 'Who is on my head.', thumb: 'shot-pug.webp', need: ['big-pug.webp'], draw (g, W, H, t) {
    const land = W > H; const b = photo(g, 'big-pug.webp', W, H, land ? 0.5 : 0.63, land ? 0.45 : 0.5); if (!b) return
    Norm.draw(g, { ...P.sit, lean: -12, headA: 4 + Math.sin(t) * 2, aN: [-32, -10], aF: [40, 86], mouth: 'grin', lF: [78, 16, 4], lN: [88, 34 + Math.sin(t * 2) * 6, 0] }, { x: b.x + b.w * 0.535, y: b.y + b.h * 0.397, h: b.w * 0.36, face: 1, stand: false, time: t, suit: 1, line: '#fff', furLine: '#d9c7ae', red: '#cf1420', skin: '#fdeee0', feat: '#3a141a', weight: 0.85 })
  } },
  { id: 'moon', name: 'Nobody saw anything', from: 'Itsy', says: 'Look up.', thumb: 'moon.webp', need: ['moon.webp', 'skyline.webp', 'ledge.webp', 'bauble.webp', 'feathers.webp'], draw (g, W, H, t) {
    const land = W > H; const k = g.createLinearGradient(0, 0, W * 0.4, H); k.addColorStop(0, '#080d2a'); k.addColorStop(0.5, '#10123c'); k.addColorStop(1, '#2a0a2a'); g.fillStyle = k; g.fillRect(0, 0, W, H)
    const m = land ? { x: W * 0.665, y: H * 0.42, r: H * 0.26 } : { x: W * 0.62, y: H * 0.475, r: W * 0.31 }; const q = g.createRadialGradient(m.x, m.y, m.r * 0.7, m.x, m.y, m.r * 3.6); q.addColorStop(0, 'rgba(232,30,48,.7)'); q.addColorStop(0.4, 'rgba(150,14,44,.34)'); q.addColorStop(1, 'rgba(60,8,40,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H)
    const mo = img('moon.webp'); if (mo.ok) g.drawImage(mo, m.x - m.r, m.y - m.r, m.r * 2, m.r * 2); const sk = img('skyline.webp'); const sw = land ? W * 1.04 : W * 2.1; const sh = sw * 0.412; if (sk.ok) g.drawImage(sk, land ? -W * 0.02 : -W * 0.66, (land ? H * 0.93 : H * 0.83) - sh * 0.8, sw, sh)
    const f = g.createLinearGradient(0, H * 0.62, 0, H * 0.95); f.addColorStop(0, 'rgba(14,6,30,0)'); f.addColorStop(1, 'rgba(10,5,22,1)'); g.fillStyle = f; g.fillRect(0, H * 0.62, W, H * 0.38)
    for (let i = 0; i < 70; i++) { g.globalAlpha = 0.5 + 0.4 * rand(i + 5); g.fillStyle = '#ffe9e6'; g.beginPath(); g.arc(((rand(i) + Math.sin(t * 0.4 + i) * 0.01) % 1) * W, ((rand(i + 50) + t * (0.02 + rand(i) * 0.03)) % 1) * H, (0.4 + rand(i + 9)) * Math.min(W, H) * 0.0026, 0, TAU); g.fill() } g.globalAlpha = 1
    const a = land ? [W * 0.73, H * 0.83] : [W * 0.56, H * 0.815]; const lw = land ? W * 0.92 : W * 2.1; const lh = lw * 855 / 1400; const le = img('ledge.webp'); if (le.ok) g.drawImage(le, a[0] - lw * 0.4205, a[1] - lh * 0.0085, lw, lh)
    const h = land ? H * 0.62 : W * 0.86; Norm.draw(g, { ...P.crouch, headA: -26 + Math.sin(t * 0.8) * 3, lookY: -0.6 }, { x: a[0] + h * 0.03, y: a[1] + h * 0.02, h, face: -1, time: t, suit: 1, red: '#c20f1c', line: '#fff', skin: '#fdeee0', feat: '#3a141a', weight: 0.85 })
    const ix = land ? W * 0.44 : W * 0.17; const iy = land ? H * 0.34 : H * 0.42; Itsy.draw(g, { x: ix + Math.sin(t * 0.9) * h * 0.01, y: iy, r: h * 0.058, t, legs: 1, eyes: 1, look: [0.8, 0.5], thread: [ix, -20, 0], tilt: Math.sin(t * 0.9) * 0.05 })
  } },
  { id: 'dawn', name: 'Five more minutes', from: 'Alarm', says: 'Snoozed. Again.', thumb: 'dawn.webp', need: ['dawn.webp'], draw (g, W, H, t) {
    const land = W > H; photo(g, 'dawn.webp', W, H, 0.5, 0.5, 1.02); const R = land ? H * 0.36 : W * 0.42; const c = land ? [W * 0.6, H * 0.47] : [W * 0.5, H * 0.525]; const k = R / 21
    sheet(g, W, H, f => { f.globalAlpha = 1; dial(f, c[0], c[1], R, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = 'rgba(255,255,255,.36)'; f.fillRect(0, 0, W, H); f.globalCompositeOperation = 'source-over' })
    sheet(g, W, H, f => trio(f, { k, x0: c[0] - k * 14.5, y0: c[1] + k * 45, gap: land ? 14.4 : 13, lev: [1, 0.46, 0], t, weight: 0.38 }))
  } },
  { id: 'red', name: 'Suits us', from: 'Dog', says: 'We match.', thumb: 'santadog.webp', need: ['red.webp', 'santadog.webp'], draw (g, W, H, t) {
    const land = W > H; photo(g, 'red.webp', W, H, 0.42, 0.7, 1.12); const h = land ? H * 0.66 : W * 1.12; const x = land ? W * 0.56 : W * 0.36; const y = land ? H * 0.93 : H * 0.86
    g.save(); g.translate(x + h * 0.14, y); g.scale(1, 0.12); const s = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.55); s.addColorStop(0, 'rgba(50,0,6,.62)'); s.addColorStop(1, 'rgba(50,0,6,0)'); g.fillStyle = s; g.fillRect(-h, -h, h * 2, h * 2); g.restore()
    const i = Math.sin(t * 1.4) * 1.2; Norm.draw(g, { ...P.back, headA: i, aF: [-17 - i, -9], aN: [17 + i, 9] }, { x, y, h, time: t, suit: 1, red: '#c50f1a', skin: '#fdeee0', feat: '#3a141a', weight: 0.85 })
    const d = img('santadog.webp'); if (d.ok) { const dh = h * 0.5; g.save(); g.translate(x + h * 0.24 + dh * 0.3, y + dh * 0.035); g.rotate(Math.sin(t * 2.2) * 0.02); g.drawImage(d, -dh * 0.3, -dh, dh * 0.6, dh); g.restore() }
  } }
]
export const load = p => Promise.all(p.need.map(n => img(n).load()))
/* a finished picture at full size, ready to be saved */
export async function paint (p, W, H) { await load(p); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; p.draw(g, W, H, 3.2, true); return c }
