/* Everyone drives home for Christmas. A car is a city, the road is its 25th of December. */
import { $, view, layer, seg, io, out, back, lerp, clamp, words, rise, img, rand, TAU, RAD } from '../lib.js'
import { state } from '../engine.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'
import { eye } from './who.js'
import { sfx } from '../audio.js'

const P = Norm.POSES; const HR = 36e5; const DAY = 864e5
/* name, hours from UTC in December, lane, which car */
const CITY = [['Kiritimati', 14, 0, 5], ['Auckland', 13, 1, 1], ['Sydney', 11, 2, 0], ['Tokyo', 9, 3, 4], ['Delhi', 5.5, 0, 2], ['Nairobi', 3, 1, 8], ['Lagos', 1, 2, 6], ['London', 0, 3, 7], ['Rio', -3, 0, 9], ['New York', -5, 1, 3], ['Los Angeles', -8, 2, 10], ['Honolulu', -10, 3, 11]]
const LANE = ['#e4131d', '#2f86cf', '#1b57a3', '#113a78']; const CW = 480; const CH = 224; const NOSE = 0.89
export const season = (now = Date.now()) => {
  let y = new Date(now).getUTCFullYear(); const t0 = Y => Date.UTC(Y, 11, 24, 10); if (now > t0(y) + 2 * DAY) y++
  const live = now >= t0(y); return { y: live ? y : y - 1, t0: t0(live ? y : y - 1), live, wait: Math.ceil((t0(y) - now) / DAY) }
}
function build (pin, scene) {
  const safe = $('.safe', pin); const road = layer(pin, 'road', 2, safe); const L = layer(pin, 'cast', 2, safe); const cars = img('cars.webp'); cars.load(); Itsy.body.load()
  const h = $('.big', pin); const wh = words(h); const body = $('.body', pin); const live = $('.live', pin); const lb = $('b', live); const ls = $('span', live); const again = $('.again', pin)
  const S = season(); const list = CITY.map(c => ({ n: c[0], off: c[1], lane: c[2], car: c[3], you: false }))
  const mine = -new Date(Date.UTC(S.y, 11, 25, 12)).getTimezoneOffset() / 60; let own = list.find(c => c.off === mine)
  // between two cities your car takes the place of the nearest one, so there is always room on the track
  if (!own) { own = [...list].sort((a, b) => Math.abs(a.off - mine) - Math.abs(b.off - mine))[0]; Object.assign(own, { n: 'You', off: mine, car: 12 }) } own.you = true
  let C = [0, 0]; let R0 = 1; let lw = 1; let gp = 1; let as = 0; let ae = 1; let rep = -99; let lit = 0
  const rad = l => R0 - lw / 2 - l * (lw + gp); const spot = (l, a) => [C[0] + Math.cos(a) * rad(l), C[1] + Math.sin(a) * rad(l)]
  function size () {
    const W = view.w; const H = view.h; const tall = view.tall; const u = Math.min(W, H)
    lw = tall ? Math.min(H * 0.057, W * 0.121, H * 0.0668 - 10) : H * 0.108; gp = lw * 0.11
    if (tall) { C = [W * 1.26, H * 1.06]; R0 = H * 0.585; as = Math.PI + Math.asin(clamp((C[1] - H * 0.975) / R0, 0, 1)) + 0.03; ae = Math.PI * 1.5 - Math.asin(clamp((C[0] - W * 0.86) / R0, 0, 1)) } else { C = [W * 0.93, H * 1.72]; R0 = H * 1.335; as = Math.PI + Math.asin((C[1] - H * 0.985) / R0) + 0.02; ae = Math.PI * 1.5 + 0.0 }
    const g = road.clear(); void u; for (let l = 0; l < 4; l++) {
      const r = rad(l); g.save(); g.shadowColor = 'rgba(4,26,66,.5)'; g.shadowBlur = lw * 0.42; g.shadowOffsetY = lw * 0.12; g.shadowOffsetX = -lw * 0.03; g.strokeStyle = LANE[l]; g.lineWidth = lw; g.beginPath(); g.arc(C[0], C[1], r, Math.PI, TAU); g.stroke(); g.restore()
      g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = Math.max(1, lw * 0.018); g.beginPath(); g.arc(C[0], C[1], r + lw / 2 - g.lineWidth, Math.PI, TAU); g.stroke()
      // the finish, painted across every lane
      const n = 5; const q = lw / n; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const rr = r - lw / 2 + q * (i + 0.5); const a = ae + (j - 0.5) * q / rr; g.save(); g.translate(C[0] + Math.cos(a) * rr, C[1] + Math.sin(a) * rr); g.rotate(a); g.fillStyle = (i + j) % 2 ? '#fff' : '#0d1526'; g.fillRect(-q / 2 - 0.3, -q / 2 - 0.3, q + 0.6, q + 0.6); g.restore() }
    }
  }
  again.addEventListener('click', () => { rep = state.t; sfx('chime', 1) })
  const clock = (T, off) => { const d = new Date(T + off * HR); return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}` }
  const noon = Date.UTC(S.y, 11, 25); let old = ''
  function update (u, t) {
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear(); const now = Date.now()
    const end = S.live ? Math.min(now, S.t0 + 2 * DAY) : S.t0 + DAY; const rr = seg(t - rep, 0, 7); const go = rr < 1 ? io(rr) : seg(u, 0.98, 2.0); const T = lerp(S.t0 - HR * 1.4, end, go); const speed = rr < 1 ? 1 : clamp(Math.abs(state.vel) * 1.6) * (go > 0 && go < 1 ? 1 : 0)
    const len = lw * 1.72; const k = len / (CW * NOSE); const pos = list.map(c => { const p = (T - (noon - c.off * HR)) / DAY; return { c, p, a: as + (ae - as) * p } })
    // two tracks in the snow behind each car
    for (const q of pos) { if (q.p < -0.35 || q.p > 1.6) continue; const r = rad(q.c.lane); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(255,255,255,${0.2 * (1 - i / 6)})`; g.lineWidth = lw * 0.05; g.beginPath(); g.arc(C[0], C[1], r + s * lw * 0.24, q.a - (len * (0.3 + (i + 1) * 0.24)) / r, q.a - (len * (0.3 + i * 0.24)) / r); g.stroke() } }
    const f1 = Math.max(tall ? 10.5 : 12, lw * (tall ? 0.215 : 0.17)); g.textBaseline = 'alphabetic'
    for (const q of pos) {
      if (q.p < -0.4 || q.p > 1.6) continue; const [x, y] = spot(q.c.lane, q.a); if (x < -len * 1.5 || x > W + len * 1.5 || y > H + len * 1.5) continue
      g.save(); g.translate(x, y); g.rotate(q.a + Math.PI / 2 + Math.sin(t * 31 + q.c.off) * 0.006 * speed); if (tall) { g.shadowColor = 'transparent' }
      const b = g.createLinearGradient(len * 0.46, 0, len * 1.02, 0); b.addColorStop(0, 'rgba(255,246,205,.5)'); b.addColorStop(1, 'rgba(255,246,205,0)'); g.fillStyle = b; g.beginPath(); g.moveTo(len * 0.44, -lw * 0.2); g.lineTo(len * 1.02, -lw * 0.42); g.lineTo(len * 1.02, lw * 0.42); g.lineTo(len * 0.44, lw * 0.2); g.fill()
      if (cars.ok) g.drawImage(cars, (q.c.car % 3) * CW, Math.floor(q.c.car / 3) * CH, CW, CH, -CW * k * 0.505, -CH * k * 0.49, CW * k, CH * k)
      g.restore()
      // the name rides behind the car, along the lane. It never sits on the finish line, and it steps aside for the next car
      const r = rad(q.c.lane); const name = q.c.you && q.c.n !== 'You' ? `You, ${q.c.n}` : q.c.n; g.font = `700 ${f1}px "Parkinsans Variable"`; const wide = g.measureText(name).width; const line = (ae - q.a) * r; const tail = -len * 0.57; const clear = tail - wide - line - lw * 0.2 - f1 * 0.4
      const lx = clear > 0 ? tail : Math.min(tail, line - lw * 0.2 - f1 * 0.45); const mid = q.a + (lx - wide / 2) / r; const m = spot(q.c.lane, mid)
      const nose = Math.max(-1e4, ...pos.filter(o => o !== q && o.c.lane === q.c.lane && o.a < q.a).map(o => (o.a - q.a) * r + len / 2))
      g.save(); g.translate(m[0], m[1]); g.rotate(mid + Math.PI / 2); g.globalAlpha = clamp(Math.abs(clear) / f1) * clamp((lx - wide - nose) / f1 * 2 + 1); g.textAlign = 'right'; g.fillStyle = q.c.you ? '#ffe04d' : '#fff'; g.fillText(name, wide / 2, -f1 * 0.12)
      g.globalAlpha *= 0.82; g.font = `500 ${f1 * 0.92}px "Parkinsans Variable"`; g.fillText(q.p < 0 ? 'not yet' : q.p >= 1 ? 'home' : clock(T, q.c.off), wide / 2, f1 * 0.98); g.restore()
      if (q.c.you) { const v = spot(q.c.lane, q.a - len * 0.08 / rad(q.c.lane)); Itsy.draw(g, { x: v[0], y: v[1] - lw * 0.1 + Math.abs(Math.sin(t * 6)) * -lw * 0.03, r: lw * 0.19, t, legs: 1, eyes: 1, look: [0.5, -0.5], wing: 0, wire: ['#5a3608', '#e8ad45', '#fff0c0'] }) }
    }
    // Norm has the flag
    const F = [C[0] + Math.cos(ae) * (R0 - 2), C[1] + Math.sin(ae) * (R0 - 2)]; const nh = tall ? Math.min(H * 0.17, W * 0.4) : H * 0.228; const up = back(seg(u, 0.92, 1.2), 1.4); const w = Math.sin(t * 5.2)
    if (up > 0.02) {
      const pose = { ...P.stand, lean: -4, headA: -5, aN: [128 + w * 20, 158 + w * 24], hN: 'fist', aF: [-28, 58], hF: 'fist', lF: [10, 3, 0], lN: [-9, -10, 0], mouth: 'grin', brow: 0.6 }; const o = { x: F[0] - nh * (tall ? 0.02 : 0.04), y: F[1] + (1 - clamp(up, 0, 1.1)) * nh, h: nh, face: -1, time: t, suit: 1, line: '#fff', furLine: '#d5c3ab', red: '#d3141f', skin: '#fdf0e6' }
      g.save(); g.beginPath(); g.rect(0, 0, W, F[1] + 4); g.clip(); const hd = Norm.at(pose, 'hN', o); const an = (-20 - w * 24) * RAD; const sl = nh * (tall ? 0.5 : 0.43); const e = [hd[0] + Math.sin(an) * sl, hd[1] - Math.cos(an) * sl]
      g.strokeStyle = '#0d1526'; g.lineWidth = nh * 0.017; g.lineCap = 'round'; g.beginPath(); g.moveTo(hd[0] - Math.sin(an) * nh * 0.08, hd[1] + Math.cos(an) * nh * 0.08); g.lineTo(e[0], e[1]); g.stroke()
      const NX = 7; const NY = 5; const fw = nh * 0.46; const fh = nh * 0.3; const dn = [-Math.sin(an), Math.cos(an)]; const ac = [-Math.cos(an), -Math.sin(an)]; const m = (i, j) => { const a = i / NX; const b = j / NY; const wv = Math.sin(t * 8 - a * 5.2 + b * 0.8) * fh * 0.13 * a; return [e[0] + ac[0] * fw * a + dn[0] * (fh * b + wv), e[1] + ac[1] * fw * a + dn[1] * (fh * b + wv)] }
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = m(i, j); const b = m(i + 1.04, j); const c = m(i + 1.04, j + 1.04); const d = m(i, j + 1.04); const sh = 0.86 + 0.14 * Math.cos(t * 8 - i / NX * 5.2); g.fillStyle = (i + j) % 2 ? `rgb(${255 * sh | 0},${255 * sh | 0},${255 * sh | 0})` : '#0d1526'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.fill() }
      Norm.draw(g, pose, o); g.restore()
    }
    // five red lights, then none
    const s0 = seg(u, 0.5, 0.95); const off = seg(u, 0.97, 1.16); if (s0 > 0 && off < 1) {
      const d = tall ? W * 0.115 : H * 0.095; const x0 = h.offsetLeft + d * 0.6; const y0 = h.offsetTop + d * 0.9; const n = Math.floor(s0 * 5.6); if (n !== lit) { if (n > lit && n < 6 && u > 0.5) sfx('chime', n); lit = n }
      for (let i = 0; i < 5; i++) { const x = x0 + i * d * 1.36; const y = y0 + off * off * H * 1.1 * (0.8 + rand(i) * 0.5) - (1 - out(seg(u, 0.42, 0.6))) * H * 0.4; Itsy.silk(g, x, -4, x + d * 0.03, y - d * 0.76, t + i, 0, `rgba(255,255,255,${0.8 * (1 - seg(off, 0, 0.1))})`, 1.4); Itsy.draw(g, { x, y, r: d / 2, t, tilt: off * (rand(i + 3) - 0.5) * 3 }); if (i >= n || off > 0) { g.fillStyle = 'rgba(8,28,66,.62)'; g.beginPath(); g.arc(x, y, d * 0.505, 0, TAU); g.fill() } else { const q = g.createRadialGradient(x, y, d * 0.46, x, y, d * 0.95); q.addColorStop(0, 'rgba(255,30,20,.55)'); q.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, d * 0.95, 0, TAU); g.arc(x, y, d * 0.49, 0, TAU, true); g.fill(); g.globalCompositeOperation = 'lighter'; const c2 = g.createRadialGradient(x - d * 0.06, y - d * 0.08, 0, x, y, d * 0.5); c2.addColorStop(0, 'rgba(255,120,80,.62)'); c2.addColorStop(1, 'rgba(210,20,10,.12)'); g.fillStyle = c2; g.beginPath(); g.arc(x, y, d * 0.5, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over' } }
    }
    for (let i = 0; i < 46; i++) { const y = ((rand(i) + t * (0.03 + rand(i + 9) * 0.05)) % 1.04) * H; g.globalAlpha = 0.8; g.fillStyle = '#fff'; g.beginPath(); g.arc(((rand(i + 60) + Math.sin(t * 0.3 + i) * 0.012) % 1) * W, y, 0.8 + rand(i + 5) * 1.8, 0, TAU); g.fill() } g.globalAlpha = 1
    rise(wh, seg(u, 1.02, 1.36)); const c = seg(u, 1.2, 1.44); body.style.opacity = c; body.style.transform = `translate3d(0,${(1 - out(c)) * 22}px,0)`; const e = seg(u, 1.34, 1.56); live.style.opacity = again.style.opacity = e
    const on = CITY.filter(c => { const p = (T - (noon - c[1] * HR)) / DAY; return p >= 0 && p < 1 }).length; const a = `${clock(T, mine)}`; const done = go >= 1; const txt = done && !S.live ? `${S.wait} ${S.wait === 1 ? 'day' : 'days'}|to the next race. Still warming up.` : `${a}|where you are. Christmas is on in ${on} of 12 cities.`
    if (txt !== old) { old = txt; const [x, y] = txt.split('|'); lb.textContent = x; ls.textContent = y }
  }
  return { size, update }
}
const reveal = (s, r) => { s.pin.style.clipPath = r >= 1 ? 'none' : `circle(${eye.r.toFixed(1)}px at ${eye.x.toFixed(1)}px ${eye.y.toFixed(1)}px)` }
export default { id: 'race', hold: 5, name: 'the race', color: '#38b6ff', bar: '#8ccaf3', span: 3, stop: 2.1, reveal, build }
