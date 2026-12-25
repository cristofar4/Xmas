/* The night, as remembered with a marker pen.
   Every drawing is a list of SVG paths in a box from -50 to 50. A letter in front of the path says how to colour it:
   r red, k black, e rub out what is behind, t thin line, n no outline. */
import { clamp, seg, rand, TAU } from './lib.js'

const o = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 1 ${2 * r} 0a${r} ${q} 0 1 1 ${-2 * r} 0Z`
const star = (x, y, r, k = 0.42, a = -90) => { let d = ''; for (let i = 0; i < 10; i++) { const q = i % 2 ? r * k : r; const b = (a + i * 36) * Math.PI / 180; d += `${i ? 'L' : 'M'}${(x + Math.cos(b) * q).toFixed(1)} ${(y + Math.sin(b) * q).toFixed(1)}` } return d + 'Z' }
const rays = (x, y, a, b, n = 8, from = 0) => { const d = []; for (let i = 0; i < n; i++) { const q = from + i / n * TAU; d.push(`M${(x + Math.cos(q) * a).toFixed(1)} ${(y + Math.sin(q) * a).toFixed(1)}L${(x + Math.cos(q) * b).toFixed(1)} ${(y + Math.sin(q) * b).toFixed(1)}`) } return d }

export const ART = {
  spider: ['tM0-50L0-26', 'M-15 2Q-30-21-39-9L-45 15', 'M15 2Q30-21 39-9L45 15', 'M-17 9Q-32-6-37 7L-41 29', 'M17 9Q32-6 37 7L41 29', 'M-17 15Q-30 9-32 21L-33 40', 'M17 15Q30 9 32 21L33 40', 'M-13 22Q-22 22-22 33L-19 48', 'M13 22Q22 22 22 33L19 48', 'r' + o(0, 10, 19), 'eM-4-9L-4-15L4-15L4-9Z', 'eM0-15Q-15-29-17-18Q-15-11 0-15Q15-29 17-18Q15-11 0-15Z', 'e' + o(-7, 9, 5, 6.4), 'e' + o(7, 9, 5, 6.4), 'k' + o(-6, 11, 1.7), 'k' + o(8, 11, 1.7), 'tM-6 21Q0 25 6 21'],
  city: ['r' + o(4, -14, 31), 'eM-48 44L-48 8L-34 8L-34-7L-21-7L-21 17L-10 17L-10-20L-4-20L-4-31L-1-41L2-31L2-20L8-20L8 11L19 11L19-4L33-4L33 20L47 20L47 44Z', 'tM-43 15l5 0M-43 23l5 0', 'tM-43 31l5 0', 'tM-30 1l5 0', 'tM-30 9l5 0', 'tM-30 25l5 0', 'tM-5-11l6 0', 'tM-5-2l6 0', 'tM-5 14l6 0', 'tM-5 30l6 0', 'tM23 4l5 0', 'tM23 13l5 0', 'tM23 29l5 0', 'tM38 28l5 0'],
  stocking: ['rM-13-20L14-20L12 9Q15 18 27 23Q38 29 33 39Q27 47 10 43Q-11 38-14 21Z', 'eM-18-37L19-37L18-19L-17-19Z', 'tM-12-27L-6-31L0-25L6-31L13-26', 'M15-37Q18-49 11-48Q5-46 10-37', 'M-13 25Q-2 17 7 27Q8 36 2 41', 'M21 45Q19 32 34 30'],
  tree: ['eM0-38L13-19L7-19L21 1L13 1L30 28L-30 28L-13 1L-21 1L-7-19L-13-19Z', 'eM-5 28L-5 41L5 41L5 28Z', 'r' + star(0, -42, 8), 'M-11-6Q2 3 15-7', 'M-20 17Q2 28 23 14', 'r' + o(-8, 9, 3.6), 'r' + o(9, 8, 3.6), 'r' + o(1, -12, 3.2)],
  snowman: ['e' + o(0, 26, 22, 20), 'e' + o(0, -12, 16), 'kM-11-26L-9-45L10-44L11-25Z', 'M-18-25Q0-22 18-25', 'k' + o(-5, -15, 1.7), 'k' + o(7, -15, 1.7), 'rM1-11L-15-6L1-6Z', 'M-15 3Q0 11 15 3', 'M10 5L14 20', 'eM-15 14L16 14L16 33L-15 33Z', 'M-10 14L-8 9L0 9L2 14', 'e' + o(1, 23.5, 6.4), 'k' + o(1, 23.5, 2.4), 'M21 20L43 4', 'M35 10L37 1', 'M35 10L45 13', 'M-23 14L-31 9', 'M-24 23L-36 23', 'M-23 32L-31 37'],
  dog: ['eM-21-22Q-37-33-36-8Q-33 3-21-4Z', 'eM21-22Q37-33 36-8Q33 3 21-4Z', 'eM-22-19Q0-40 22-19Q27 4 24 17Q21 31 13 37L9 30L5 41L0 32L-5 41L-9 30L-13 37Q-21 31-24 17Q-27 4-22-19Z', 'M-13-26L-10-19L-6-27L-2-19L2-27L6-19L10-26', 'e' + o(-11, -5, 10), 'e' + o(11, -5, 10), 'M-1.5-6Q0-8 1.5-6', 'M-21-6L-25-9', 'M21-6L25-9', 'k' + o(-9, -4, 2.6), 'k' + o(9, -4, 2.6), 'kM-6 9L6 9L0 16Z', 'M0 16L0 21', 'M-9 21Q-3 27 0 21Q3 27 9 21'],
  gift: ['rM-27-8L27-8L25 39L-25 39Z', 'eM-31-20L31-20L31-7L-31-7Z', 'eM-6-20L6-20L6 39L-6 39Z', 'eM0-20Q-28-47-29-30Q-27-19 0-20Z', 'eM0-20Q28-47 29-30Q27-19 0-20Z', 'M-3-20L-13-9', 'M3-20L13-9'],
  pull: ['M-45 3L-40-31Q-22-35-25-21Q-28-12-42-14', 'M-15-32L-19-7Q-18 5-9 4Q0 3 2-32', 'M13-32L9 3L24 3', 'M35-32L31 3L46 3', 'M-50 25Q-25 17 0 25T50 24', 'M-50 31Q-25 23 0 31T50 30', 'tM-42 22L-38 29M-32 20L-28 27', 'tM-30 20L-26 27', 'tM-18 20L-14 28', 'tM-6 23L-2 31', 'tM6 26L10 32', 'tM18 27L22 33', 'tM30 26L34 32', 'tM42 24L45 30'],
  car: ['M-47-3L-37-15L-35-8L-26-19L-23-10L-13-20L-9-4', 'eM-46 21L-46 1L-7 1L-3-19L18-19L27 0L43 4L46 21Z', 'M1-13L-1 1L20 1L14-13Z', 'tM7-13L7 1', 'e' + o(-27, 22, 10), 'e' + o(27, 22, 10), 'k' + o(-27, 22, 3), 'k' + o(27, 22, 3), 'rM39 7L46 9L46 14L39 13Z', 'M-54 8L-62 8', 'M-54 16L-66 16'],
  table: ['e' + o(0, 0, 43), 't' + o(0, 0, 39), ...[0, 1, 2, 3, 4, 5].flatMap(i => { const a = i / 6 * TAU + 0.3; const x = Math.cos(a) * 26; const y = Math.sin(a) * 26; const h = a + 2.4; return ['e' + o(x, y, 8.4), 't' + o(x, y, 5.6), `M${(x + Math.cos(h) * 8).toFixed(1)} ${(y + Math.sin(h) * 8).toFixed(1)}l${(Math.cos(h) * 5).toFixed(1)} ${(Math.sin(h) * 5).toFixed(1)}`] }), 'r' + o(0, 0, 6), ...rays(0, 0, 7, 13, 8, 0.4)],
  cat: ['kM-33 13Q-37-17-6-20Q29-23 33 5Q34 27 4 28Q-29 30-33 13Z', 'eM6-12L9-24L16-15Q22-15 26-14L33-23L34-9Q40 4 27 9Q12 12 6 2Q3-5 6-12Z', 'M12-3Q15 0 18-3', 'M25-4Q28-1 31-4', 'k' + o(22, 1, 1.4), 'tM36 0L45-2', 'tM36 3L45 5', 'M-32 18Q-24 40 4 35Q18 33 16 25', 'M33-34L42-34L33-25L42-25', 'M20-41L26-41L20-35L26-35'],
  clock: ['e' + o(0, 0, 37), 't' + o(0, 0, 32), ...rays(0, 0, 27, 31, 12), 'M0 0L0-24', 'rM-1.5-1L-10 15L-7 16L2 1Z', 'k' + o(0, 0, 2.4), 'M-24 30L-32 41', 'M24 30L32 41', 'M-39-25Q-43-38-28-40', 'M39-25Q43-38 28-40'],
  ginger: ['eM-8-19Q-17-26-15-35Q-10-47 0-47Q10-47 15-35Q17-26 8-19Q14-15 27-20Q40-21 38-10Q35-3 15-2Q14 10 25 30Q27 43 16 43Q8 42 0 20Q-8 42-16 43Q-27 43-25 30Q-14 10-15-2Q-35-3-38-10Q-40-21-27-20Q-14-15-8-19Z', 'k' + o(-5, -34, 1.8), 'k' + o(5, -34, 1.8), 'M-6-27Q0-21 6-27', 'r' + o(0, -9, 2.6), 'r' + o(0, 1, 2.6), 'tM-32-20L-29-15L-33-11L-29-6', 'tM32-20L29-15L33-11L29-6', 'tM-25 31L-20 28L-16 33L-11 29', 'tM25 31L20 28L16 33L11 29'],
  teddy: ['e' + o(-15, -36, 8), 'e' + o(15, -36, 8), 'e' + o(-13, 37, 10, 8), 'e' + o(13, 37, 10, 8), 'eM-17-4Q-37 0-35 13Q-29 20-15 10Z', 'eM17-4Q37-20 41-9Q39 4 15 9Z', 'e' + o(0, 16, 21), 'e' + o(0, -22, 20, 18), 'e' + o(0, -15, 8.4, 7), 'kM-3.4-18L3.4-18L0-14Z', 'M0-14L0-11', 'k' + o(-8, -25, 1.9), 'k' + o(8, -25, 1.9), 'rM0-1Q-14-8-15 0Q-13 6 0 1Q13 6 15 0Q14-8 0-1Z', 'tM-5 17L5 25', 'tM5 17L-5 25'],
  hat: ['rM-31 14Q-27-31 6-35Q33-35 39-3Q30-15 21-14Q28 0 28 14Z', 'M-6-22Q6-28 16-20', 'eM-36 14Q-31 8-25 12Q-19 7-13 12Q-7 7-1 12Q5 7 11 12Q17 7 23 12Q30 7 34 15Q36 24 29 26Q22 30 16 26Q10 30 4 26Q-2 30-8 26Q-14 30-20 26Q-27 30-33 25Q-38 19-36 14Z', 'e' + o(39, 3, 7)],
  cane: ['eM-13 46L-13-17Q-13-45 10-45Q33-45 33-20L20-20Q20-32 10-32Q0-32 0-17L0 46Z', 'rM-13 36L0 27L0 17L-13 26Z', 'rM-13 14L0 5L0-5L-13 4Z', 'rM-13-8L0-17L1-25L-11-28Z', 'rM-1-43L6-32L14-31L13-45Z', 'rM28-37L20-28L21-21L33-22Z'],
  ow: ['M-34-10Q-46 14-25 17Q-5 14-12-10Q-22-26-34-10Z', 'M-1-18L4 14L13-6L22 13L28-20', 'kM39-22L43-22L41 5L38 5Z', 'k' + o(39, 13, 2.8), 'M-40-30L-46-39', 'M-22-34L-23-45', 'M0-32L3-43', 'M24-34L31-43', 'M-32 29L-37 38', 'M-6 28L-7 40', 'M20 27L25 37'],
  star: ['e' + star(0, 0, 44, 0.5), 'k' + o(-8, -3, 1.8), 'k' + o(8, -3, 1.8), 'M-7 7Q0 13 7 7'],
  bell: ['eM-24 22Q-15 14-15-6Q-14-30 0-30Q14-30 15-6Q15 14 24 22Z', 'M-24 22L24 22', 'r' + o(0, 27, 5), 'M-5-30Q-5-40 0-40Q5-40 5-30', 'M-32-8Q-37 4-32 14', 'M32-8Q37 4 32 14'],
  heart: ['rM0 40Q-52 2-34-24Q-13-42 0-14Q13-42 34-24Q52 2 0 40Z'],
  flake: [...[0, 1, 2, 3, 4, 5].flatMap(i => { const a = i / 6 * TAU; const c = Math.cos(a); const s = Math.sin(a); const p = (r, q) => `${(c * r - s * q).toFixed(1)} ${(s * r + c * q).toFixed(1)}`; return [`M0 0L${p(42, 0)}`, `M${p(34, 11)}L${p(23, 0)}L${p(34, -11)}`] })],
  small: ['e' + star(0, 0, 42, 0.42)],
  redstar: ['r' + star(0, 0, 42, 0.42, -84)],
  spark: ['M0-42L0-12', 'M0 12L0 42', 'M-42 0L-12 0', 'M12 0L42 0', 'tM-24-24L-13-13', 'tM24 24L13 13', 'tM24-24L13-13', 'tM-24 24L-13 13'],
  curl: ['M-4 2Q4-8 11 3Q14 18-3 20Q-24 17-20-5Q-10-29 14-23Q38-10 30 18'],
  moon: ['eM13-40Q-34-36-34 3Q-28 42 17 38Q-10 22-10-2Q-9-26 13-40Z'],
  bauble: ['r' + o(0, 8, 30), 'eM-7-21L-7-31L7-31L7-21Z', 'M0-31L0-50', 'M-18 0Q-15-10-5-13'],
  paw: ['k' + o(0, 14, 18, 15), 'k' + o(-23, -6, 7, 9), 'k' + o(-9, -21, 7, 10), 'k' + o(9, -21, 7, 10), 'k' + o(23, -6, 7, 9)],
  holly: ['eM-2 4Q-14 6-16-4Q-26-2-27-12Q-37-13-40-22Q-29-26-24-20Q-17-27-11-19Q-2-20 0-8Z', 'eM2 4Q14 6 16-4Q26-2 27-12Q37-13 40-22Q29-26 24-20Q17-27 11-19Q2-20 0-8Z', 'r' + o(-6, 13, 7), 'r' + o(6, 14, 7), 'r' + o(0, 4, 7)],
  x: ['M-24-24L24 24', 'M24-24L-24 24'],
  arrow: ['M-40 20Q-14-34 30-14', 'M14-24L32-13L20 5']
}
/* which scene each drawing remembers */
export const LINK = { stocking: ['hero', 'the stockings'], spider: ['drop', 'the spider coming down'], ow: ['bite', 'the bite'], hat: ['suits', 'the red suit'], teddy: ['fog', 'the bear in the fog'], ginger: ['fog', 'the gingerbread man in the fog'], city: ['roof', 'the rooftops'], pull: ['pull', 'the rope'], gift: ['wrap', 'wrapping a present'], snowman: ['cheese', 'the snowman with the camera'], dog: ['who', 'the dog with the list'], car: ['race', 'the race'], table: ['together', 'the round table'], cat: ['together', 'the cat'], clock: ['dawn', 'seven in the morning'] }
const BIG = ['spider', 'dog', 'city', 'gift', 'snowman', 'pull', 'table', 'ginger', 'car', 'hat', 'cat', 'teddy', 'clock', 'ow', 'stocking', 'tree', 'cane']
const SMALL = ['star', 'heart', 'flake', 'redstar', 'bell', 'spark', 'small', 'curl', 'holly', 'moon', 'paw', 'bauble', 'flake', 'heart', 'x', 'small', 'spark', 'redstar', 'arrow', 'curl', 'small', 'x', 'flake', 'heart', 'spark', 'redstar', 'small', 'moon', 'x', 'spark']

/* paths become points once, and are kept */
const cache = {}
function points (name) {
  if (cache[name]) return cache[name]
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); let total = 0
  const list = ART[name].map(s => {
    const f = /^[rketn]/.test(s) ? s[0] : ''; el.setAttribute('d', f ? s.slice(1) : s); const L = el.getTotalLength(); const n = Math.max(2, Math.round(L / 2.1)); const p = []
    for (let i = 0; i <= n; i++) { const q = el.getPointAtLength(L * i / n); p.push(q.x, q.y) } total += L; return { f, p, L, z: /z$/i.test(s) }
  })
  return (cache[name] = { list, total })
}

/* k = how much of it is drawn, 0..1 */
export function doodle (g, name, x, y, size, o = {}) {
  const { k = 1, rot = 0, frame = 0, ink = '#17110e', red = '#cf1720', w = 2.6, amp = 0.7, paper = null } = o; if (k <= 0) return
  const D = points(name); let left = D.total * k; const s = size / 50; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; let id = 0
  for (const c of D.list) {
    if (left <= 0) break; id += 3.7; const n = c.p.length / 2; const m = left >= c.L ? n : Math.max(2, Math.floor(n * left / c.L)); const full = m === n; left -= c.L; const q = frame * 31.7 + id
    g.beginPath(); for (let i = 0; i < m; i++) { const j = c.z && i === n - 1 ? 0 : i; const X = c.p[j * 2] + amp * (Math.sin(j * 0.4 + q) * 0.5 + Math.sin(j * 0.17 + q * 1.9) * 0.7); const Y = c.p[j * 2 + 1] + amp * (Math.cos(j * 0.37 + q * 1.3) * 0.5 + Math.sin(j * 0.15 + q * 0.7) * 0.7); i ? g.lineTo(X, Y) : g.moveTo(X, Y) }
    if (full && c.f && c.f !== 't') { const op = g.globalCompositeOperation; if (c.f === 'e' && paper) { g.fillStyle = paper; g.fill() } else if (c.f === 'e') { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = op } else if (c.f !== 'n') { g.fillStyle = c.f === 'r' ? red : ink; g.fill() } }
    if (c.f !== 'n') { g.strokeStyle = ink; g.lineWidth = (c.f === 't' ? 0.62 : 1) * w; g.stroke() }
  }
  g.restore()
}

/* scatter them over a wall: big ones first, each where there is most room, close to his head if possible */
export function scatter (W, H, { head, solid, big = BIG, small = SMALL, pad = 10, top = 0, fill = 0.5 }) {
  const step = Math.max(9, Math.sqrt(W * H) / 90); const free = []
  const gap = (x, y) => { let d = Math.min(x, W - x, y - top, H - y); for (const b of solid) { const v = b.r ? Math.hypot(x - b.x, y - b.y) - b.r : Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)); if (v < d) d = v } return d }
  for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) { const d = gap(x, y); if (d > pad) free.push([x, y, d]) }
  const unit = Math.sqrt(free.length * step * step * fill / (big.length * Math.PI + small.length * Math.PI * 0.14)); const out = []; const far = Math.hypot(W, H)
  const put = (name, r, i) => {
    let best = null; let bs = -1e9
    for (const f of free) { let d = f[2]; for (const p of out) { const v = Math.hypot(f[0] - p.x, f[1] - p.y) - p.r; if (v < d) d = v; if (d < 2) break } const s = Math.min(d, r * 1.12) / r * 3 - Math.hypot(f[0] - head[0], f[1] - head[1]) / far * 1.5 + rand(f[0] * 0.13 + f[1] * 0.37 + i) * 0.08; if (s > bs) { bs = s; best = [f[0], f[1], d] } }
    if (!best) return; const q = Math.min(r, best[2]); if (q < r * 0.45) return
    out.push({ name, x: best[0], y: best[1], r: q, rot: (rand(i * 5.3 + 2) - 0.5) * 0.42 })
  }
  big.forEach((n, i) => put(n, unit * (0.94 + rand(i + 9) * 0.16), i)); small.forEach((n, i) => put(n, unit * (0.25 + rand(i * 3 + 1) * 0.2), i + 40))
  const d = out.map(p => Math.hypot(p.x - head[0], p.y - head[1])); const mx = Math.max(...d); out.forEach((p, i) => { p.at = d[i] / mx })
  return out
}
/* finished drawings are kept as three small pictures each, so a whole wall stays quick */
const print = (p, f, z, o) => { if (p.z !== z) { p.pics = [null, null, null]; p.z = z } const R = Math.ceil(p.r * 1.5 * z); const b = document.createElement('canvas'); b.width = b.height = R * 2; const x = b.getContext('2d'); x.setTransform(z, 0, 0, z, R, R); doodle(x, p.name, 0, 0, p.r * 0.94, { w: o.w || 2.7, ...o.style, rot: p.rot, frame: f }); p.pics[f] = b }
/* make them ahead of time, a few at a time */
export function cook (list, z, o = {}) {
  let n = 0; const go = () => { const end = Math.min(list.length * 3, n + 4); for (; n < end; n++) { const p = list[Math.floor(n / 3)]; if (p.z !== z || !p.pics[n % 3]) print(p, n % 3, z, o) } if (n < list.length * 3) setTimeout(go, 24) }; setTimeout(go, 60)
}
/* draw a whole wall */
export function wall (g, list, t, progress = 1, o = {}) {
  const m = g.getTransform(); const z = Math.hypot(m.a, m.b); let budget = 3
  list.forEach((p, i) => {
    const k = clamp(seg(progress, p.at * 0.72, p.at * 0.72 + 0.28)); if (k <= 0) return; const f = o.still ? 0 : Math.floor(t * 5 + i * 0.7) % 3; const S = p.r * 0.94; const q = { rot: p.rot, frame: f, w: o.w || 2.7, ...o.style }
    if (k < 1 || o.still) return doodle(g, p.name, p.x, p.y, S, { ...q, k })
    const R = Math.ceil(p.r * 1.5 * z); if (p.z !== z || !p.pics[f]) { if (budget-- > 0) print(p, f, z, o); else if (p.z !== z || !p.pics.some(Boolean)) return doodle(g, p.name, p.x, p.y, S, q) }
    const pic = p.pics[f] || p.pics.find(Boolean)
    const hop = p.hot ? 1.12 : 1; g.save(); g.translate(p.x, p.y); g.scale(hop, hop); g.drawImage(pic, -R / z, -R / z, R * 2 / z, R * 2 / z); g.restore()
  })
}
