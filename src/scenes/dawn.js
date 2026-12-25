/* Seven o'clock. Three of him in one profile, and the red draining out from left to right. */
import { $, view, layer, cover, place, seg, io, out, back, lerp, clamp, mouse, words, rise, TAU } from '../lib.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'
import { sfx } from '../audio.js'

const P = Norm.POSES
const WIN = [-27, -63, 27, -8]
const SAY = ['Five more minutes', 'And five more', 'Last five', 'Norm. Get up.']
let mid = [0.64, 0.5]

/* a clock with nothing on it but the time. min = minutes past seven */
export function dial (f, x, y, R, min, inn = 1) {
  f.strokeStyle = '#fff'; f.lineCap = 'butt'; f.lineWidth = R * 0.115; f.beginPath(); f.arc(x, y, R * (0.86 + 0.14 * inn), -Math.PI / 2, -Math.PI / 2 + TAU * inn); f.stroke()
  const hand = (a, l0, l1, wd) => { f.save(); f.translate(x, y); f.rotate(a); f.lineWidth = wd; f.beginPath(); f.moveTo(0, -l0); f.lineTo(0, -l1 * inn); f.stroke(); f.restore() }
  hand((7 + min / 60) / 12 * TAU, -R * 0.13, R * 0.62, R * 0.115); hand(min / 60 * TAU, -R * 0.13, R * 1.2, R * 0.075)
}
/* k = size, x0 y0 = where the first one's hip is, gap = how far apart, lev = how dressed each one is */
export function trio (g, { k, x0, y0, gap, lev, t, fan = 1, up = 0, mx = 0, awake = false, weight = 0.34 }) {
  const yawn = Math.sin(t * 0.7) > 0.93
  for (const i of [2, 1, 0]) {
    const q = [1, 0.95, 0.9][i]; const h = k * 100 * q; const x = x0 + fan * i * k * gap - mx * k * (3 - i) * 0.6; const y = y0 + up - (1 - q) * k * 41 + fan * i * k * 2.1; const sway = Math.sin(t * 0.9 + i * 0.8)
    const p = { ...P.stand, headA: [3, 1, -3][i] + sway * 1.1, eyes: i === 2 || awake ? (yawn && !awake ? 'shut' : 'wide') : ['shut', 'down'][i], brow: [0.1, 0.3, 0.9][i], mouth: ['smirk', 'flat', yawn ? 'oh' : 'flat'][i], lookX: 0.8, lookY: 0.1, breathe: 1, hatSway: sway * 1.6 }
    const o = { x, y, h, time: t + i * 0.37, stand: false, win: WIN, weight, amp: 0.14 }
    if (i < 2) { g.save(); g.globalCompositeOperation = 'destination-out'; Norm.draw(g, p, { ...o, suit: lev[i] > 0.02 ? 1 : 0, tone: '#000', skin: '#000', hair: '#000', line: '#000' }); g.restore() }
    if (lev[i] < 1) Norm.draw(g, p, { ...o, suit: 0, tone: 'rgba(255,255,255,.07)', skin: 'rgba(255,255,255,.12)', hair: 'rgba(255,255,255,.04)' })
    if (lev[i] > 0.01) Norm.draw(g, p, { ...o, suit: 1, alpha: lev[i], skin: `rgba(255,255,255,${0.12 * lev[i]})`, red: '#e01724', furLine: '#d8b9b4' })
  }
  // they dissolve into the morning
  g.save(); g.globalCompositeOperation = 'destination-out'; const m = g.createLinearGradient(0, y0 - k * 28, 0, y0 - k * 13); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); g.fillStyle = m; g.fillRect(-9999, y0 - k * 28, 19999, k * 120); g.restore()
}

function build (pin) {
  const photo = $('.photo', pin); const h2 = $('.big', pin); const w = words(h2); const line = $('.line', pin); const btn = $('.btn', pin); const C = layer(pin, 'clock', 1.5, $('.safe', pin)); const L = layer(pin, 'cast', 2, $('.safe', pin)); Itsy.body.load()
  let box; let c = [0, 0]; let R = 100; let k = 10; let x0 = 0; let y0 = 0; let boost = 0; let presses = 0; let off = 0; let offV = 0
  const size = () => {
    const W = view.w; const H = view.h; const tall = view.tall; box = cover(2200, 1345, 0.5, 0.5, 1.1); place(photo, box)
    c = tall ? [W * 0.5, H * 0.36] : [W * 0.665, H * 0.49]; R = tall ? Math.min(W * 0.41, H * 0.235) : Math.min(H * 0.375, W * 0.215); k = R / (tall ? 20.6 : 21.4); x0 = c[0] - k * 15.5; y0 = c[1] + k * 45; mid = [c[0] / W, c[1] / H]
  }
  btn.addEventListener('click', () => {
    if (++presses % 4) { boost = 1; off -= 5; sfx('chime', 4 - presses % 4) } else { boost = 0; off = 0; sfx('win') } btn.textContent = SAY[presses % 4]
  })
  function update (u, t, dt, r) {
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear(); const f = C.clear(); const mx = mouse.sx - 0.5
    photo.style.transform = `translate3d(${(box.x - mx * 18).toFixed(1)}px,${(box.y + (1 - out(seg(u, 0, 1.6))) * H * 0.045).toFixed(1)}px,0)`
    boost = Math.max(0, boost - dt * (presses % 4 ? 0.16 : 3)); offV += (off - offV) * (1 - Math.exp(-dt * 3.2))
    const inn = out(seg(u, 0.35, 0.95)); dial(f, c[0], c[1], R, lerp(-165, 0, io(seg(u, 0.4, 1.25))) + offV + seg(u, 1.5, 3) * 20, inn)
    // one man becomes three: dressed, half gone, plain
    const fan = back(clamp(seg(u, 0.62, 1.12)), 1.1); const end = seg(u, 1.72, 2.25); const lev = [1 - end, lerp(1, 0.46, seg(u, 0.75, 1.15)) * (1 - end), 1 - seg(u, 0.8, 1.2)].map(v => Math.max(v, out(clamp(boost * 1.6)))); const up = (1 - out(seg(u, 0.18, 0.72))) * k * 34
    trio(g, { k, x0, y0, gap: tall ? 13.2 : 14.6, lev, t, fan, up, mx, awake: up > 1 || boost > 0.3, weight: tall ? 0.42 : 0.34 })
    // and the spider is a bauble again. Mostly.
    const s = out(seg(u, 0.95, 1.3)); if (s > 0) {
      const live = clamp(boost * 2); const br = k * (tall ? 2.5 : 2.7); const len = y0 - k * 42; const a = Math.sin(t * 1.25) * 0.045 + mx * 0.05; const px = Math.min(W - br * (tall ? 1.7 : 2.6), x0 + k * (tall ? 38.5 : 45)); const X = px - Math.sin(a) * len; const Y = -br * 3 + s * (len * Math.cos(a) + br * 3)
      Itsy.draw(g, { x: X, y: Y, r: br, t, tilt: a * 2.4, thread: [px, -10, 0], silk: 'rgba(255,255,255,.75)', legs: live, eyes: live, look: [-1, 0] })
    }
    rise(w, seg(u, 0.72, 1.16)); line.style.opacity = seg(u, 1.08, 1.3); btn.style.opacity = seg(u, 1.16, 1.36); btn.style.visibility = u > 1.16 ? 'inherit' : 'hidden'
    void r
  }
  return { size, update }
}
/* the sun comes up over the white page */
const reveal = (s, r) => {
  const sun = s.sun || (s.sun = $('.sun', s.pin)); if (r >= 1) { s.pin.style.clipPath = 'none'; sun.style.display = 'none'; return }
  const W = view.w; const H = view.h; const e = r * r * (1.6 - 0.6 * r); const x = mid[0] * W; const y = lerp(H * 1.16, mid[1] * H, io(seg(r, 0, 0.9))); const R = lerp(H * 0.13, Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 90, e)
  s.pin.style.clipPath = `circle(${R.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`; sun.style.display = 'block'; sun.style.opacity = 1 - seg(r, 0.86, 1); sun.style.background = `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px,rgba(255,170,90,0) ${(R * 0.42).toFixed(1)}px,rgba(255,176,96,.55) ${(R * 0.8).toFixed(1)}px,#ffe9b8 ${(R - 14).toFixed(1)}px,#fffaf0 ${R.toFixed(1)}px)`
}
export default { id: 'dawn', hold: 3.2, name: 'morning', color: '#ff6a5e', bar: '#2257c5', span: 2.25, stop: 1.4, reveal, build }
