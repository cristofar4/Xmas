/* Norm: a man who is only an outline.
   A small skeleton rig drawn on canvas. Every line is re-inked eight times a second, so he is never still.
   Units: he is about 100 tall. Angles are in degrees, 0 = hanging straight down, positive = the way he faces. */

const RAD = Math.PI / 180
const TAU = Math.PI * 2
const lerp = (a, b, t) => a + (b - a) * t
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const dir = a => [Math.sin(a * RAD), Math.cos(a * RAD)]
const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l]
const mid = (a, b, t = 0.5) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]

export const LEN = { thigh: 21, shin: 20.5, torso: 33, upper: 16.5, fore: 15.5 }

/* ---------- poses ---------- */
const BASE = {
  view: 'q', rot: 0, x: 0, y: 0, lean: 0, bend: 0, twist: 0,
  headA: 0, lookX: 0, lookY: 0, eyes: 'open', mouth: 'flat', brow: 0,
  aF: [10, 18], aN: [-6, 12], hF: 'relax', hN: 'relax', wF: 0, wN: 0,
  lF: [3, 1, 0], lN: [-4, -5, 0], armOver: 1, prop: null, hatSway: 0, breathe: 1
}
export const pose = o => ({ ...BASE, ...o })
export const POSES = {
  stand: pose({}),
  phone: pose({ lean: 2, bend: -2.2, headA: 20, eyes: 'down', aN: [14, 112], hN: 'phone', wN: 14, aF: [6, 14], hF: 'relax', lF: [5, 2, 0], lN: [-5, -7, 0] }),
  look: pose({ lean: -3, bend: 1, headA: -24, lookY: -1, eyes: 'open', mouth: 'oh', brow: 0.7, aN: [-10, 2], aF: [14, 30], lF: [6, 3, 0], lN: [-5, -7, 0] }),
  startle: pose({ lean: -13, bend: 2, headA: -14, eyes: 'wide', mouth: 'oh', brow: 1, aN: [58, 158], hN: 'open', aF: [82, 172], hF: 'open', lF: [24, 6, -8], lN: [-22, -34, 24] }),
  swat: pose({ lean: 8, bend: -2, headA: -20, eyes: 'wide', mouth: 'grit', brow: -1, aF: [140, 188], hF: 'open', aN: [-34, 40], hN: 'fist', lF: [20, 4, 0], lN: [-18, -28, 14] }),
  bitten: pose({ lean: -17, bend: 4, headA: -24, eyes: 'shut', mouth: 'yell', brow: -1, aF: [120, 168], hF: 'open', aN: [-30, 96], hN: 'open', lF: [34, -2, -12], lN: [-24, -52, 40] }),
  run1: pose({ lean: 16, bend: -1, headA: -8, eyes: 'wide', mouth: 'grit', brow: 0.8, aN: [-46, 34], aF: [48, 130], hN: 'fist', hF: 'fist', lF: [50, -14, -10], lN: [-24, -72, 42] }),
  run2: pose({ lean: 14, bend: -1, headA: -6, eyes: 'wide', mouth: 'grit', brow: 0.8, aN: [44, 128], aF: [-44, 38], hN: 'fist', hF: 'fist', lF: [-26, -76, 44], lN: [52, -12, -10] }),
  front: pose({ view: 'front', aF: [-9, -5], aN: [9, 5], lF: [-3, -2, 0], lN: [3, 2, 0] }),
  shrug: pose({ view: 'front', aF: [-28, -98], aN: [28, 98], hF: 'open', hN: 'open', wF: -30, wN: 30, headA: 7, brow: 0.9, mouth: 'wavy', lF: [-4, -2, 0], lN: [4, 2, 0] }),
  wave: pose({ view: 'front', aF: [-10, -6], aN: [104, 168], hN: 'open', headA: 5, mouth: 'smile', brow: 0.5, lF: [-3, -2, 0], lN: [4, 2, 0] }),
  fall: pose({ view: 'front', rot: -18, lean: 6, aF: [-122, -158], aN: [112, 150], hF: 'open', hN: 'open', eyes: 'wide', mouth: 'yell', brow: 1, lF: [-34, 22, -20], lN: [46, -28, 24] }),
  hero: pose({ view: 'front', aF: [-34, 30], aN: [34, -30], hF: 'fist', hN: 'fist', mouth: 'smirk', brow: -0.4, lF: [-9, -5, 0], lN: [9, 5, 0] }),
  back: pose({ view: 'back', aF: [-16, -8], aN: [16, 8], lF: [-7, -4, 0], lN: [7, 4, 0], hF: 'relax', hN: 'relax' }),
  crouch: pose({ lean: 34, bend: -4, headA: -30, eyes: 'open', brow: -0.5, mouth: 'smirk', aN: [18, 32], hN: 'fist', aF: [40, 62], hF: 'fist', lF: [104, -28, 0], lN: [78, -46, 0] }),
  throw: pose({ lean: 26, bend: -5, headA: -24, eyes: 'open', brow: -0.7, mouth: 'grit', aF: [98, 92], hF: 'point', aN: [30, 64], hN: 'fist', lF: [104, -28, 0], lN: [74, -50, 0] }),
  sit: pose({ lean: -5, bend: -2, headA: 2, aN: [18, 62], aF: [22, 70], hN: 'relax', hF: 'relax', lF: [84, 6, 4], lN: [80, -4, 0], mouth: 'smile' }),
  selfie: pose({ lean: -8, bend: -1, headA: -6, aF: [118, 138], hF: 'phoneUp', aN: [20, 74], lF: [84, 6, 4], lN: [80, -4, 0], mouth: 'grin', brow: 0.6 }),
  recline: pose({ lean: -36, bend: -4, headA: 16, aN: [-38, -20], hN: 'relax', wN: 40, aF: [44, 104], hF: 'relax', lF: [90, 86, 74], lN: [128, 20, 0], mouth: 'smile' }),
  pull1: pose({ lean: -30, bend: 5, headA: 16, eyes: 'open', mouth: 'grit', brow: -1, aN: [66, 82], aF: [82, 90], hN: 'fist', hF: 'fist', lF: [56, 16, 6], lN: [36, -40, 0] }),
  pull2: pose({ lean: -40, bend: 6, headA: 20, eyes: 'shut', mouth: 'grit', brow: -1, aN: [40, 96], aF: [60, 98], hN: 'fist', hF: 'fist', lF: [66, 22, 10], lN: [50, -42, 0] }),
  cross: pose({ view: 'front', aF: [-20, 78], aN: [20, -82], hF: 'fist', hN: 'fist', mouth: 'smirk', brow: -0.3, lF: [-5, -3, 0], lN: [5, 3, 0] }),
  mug: pose({ view: 'front', aF: [-14, 96], aN: [14, 6], hF: 'fist', wF: 60, hN: 'relax', mouth: 'smile', brow: 0.2, eyes: 'open' }),
  lounge: pose({ lean: -13, bend: 1.5, headA: 27, eyes: 'down', mouth: 'flat', brow: -0.1, aN: [22, 122], hN: 'phone', wN: 6, aF: [30, 106], hF: 'relax', lF: [132, 26, 0], lN: [92, 84, 80] }),
  loungeLook: pose({ lean: -7, bend: 1, headA: -20, eyes: 'wide', mouth: 'oh', brow: 1, aN: [30, 96], hN: 'phone', wN: 6, aF: [-20, 24], hF: 'open', lF: [132, 26, 0], lN: [92, 84, 80] }),
  kneel: pose({ lean: 12, bend: -2, headA: -14, aN: [30, 70], aF: [44, 86], hN: 'relax', hF: 'open', lF: [92, 0, 0], lN: [4, -88, 60], mouth: 'smile' }),
  push: pose({ lean: 34, bend: -4, headA: -10, eyes: 'shut', mouth: 'grit', brow: -1, aN: [84, 92], aF: [92, 98], hN: 'open', hF: 'open', lF: [34, -18, -6], lN: [-34, -48, 40] }),
  carry: pose({ lean: -9, bend: 3, headA: 4, eyes: 'open', mouth: 'grin', brow: 0.4, aN: [34, 92], aF: [40, 96], hN: 'relax', hF: 'relax', lF: [22, 2, -4], lN: [-18, -26, 14] }),
  cheer: pose({ view: 'front', aF: [-140, -168], aN: [140, 168], hF: 'open', hN: 'open', headA: -4, mouth: 'grin', brow: 0.8, lF: [-10, -4, 0], lN: [10, 4, 0] }),
  sleep: pose({ view: 'front', aF: [-22, 74], aN: [22, -74], hF: 'relax', hN: 'relax', eyes: 'shut', mouth: 'smile', armOver: 1, lF: [-4, -3, 0], lN: [6, 2, 0] })
}
export function mix (a, b, t) {
  if (t <= 0) return a
  if (t >= 1) return b
  const o = {}
  for (const k in a) {
    const p = a[k]; const q = b[k]
    if (typeof p === 'number') o[k] = lerp(p, q, t)
    else if (Array.isArray(p)) o[k] = p.map((v, i) => lerp(v, q[i], t))
    else o[k] = t < 0.5 ? p : q
  }
  return o
}

/* ---------- ink ---------- */
class Ink {
  constructor () { this.f = 0; this.amp = 0.3; this.line = '#fff'; this.w = 0.95 }
  use (ctx) { this.c = ctx; ctx.lineJoin = ctx.lineCap = 'round'; return this }
  wob (p, id) {
    const a = this.amp; const s = id * 7.31 + this.f * 41.7
    return p.map((q, i) => [
      q[0] + a * (Math.sin(i * 1.13 + s) * 0.62 + Math.sin(i * 0.47 + s * 1.7) * 0.7),
      q[1] + a * (Math.cos(i * 0.97 + s * 1.3) * 0.62 + Math.sin(i * 0.39 + s * 0.6) * 0.7)
    ])
  }
  trace (p, close) {
    const c = this.c; const n = p.length
    if (n < 2) return
    c.beginPath()
    if (close) {
      let m = mid(p[n - 1], p[0]); c.moveTo(m[0], m[1])
      for (let i = 0; i < n; i++) { m = mid(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], m[0], m[1]) }
      c.closePath()
    } else {
      c.moveTo(p[0][0], p[0][1])
      for (let i = 1; i < n - 1; i++) { const m = mid(p[i], p[i + 1]); c.quadraticCurveTo(p[i][0], p[i][1], m[0], m[1]) }
      c.lineTo(p[n - 1][0], p[n - 1][1])
    }
  }
  /* rub out whatever is behind this shape, then optionally colour it in */
  fill (p, id, style) {
    const c = this.c; const q = this.wob(p, id); this.trace(q, true)
    const op = c.globalCompositeOperation
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill()
    c.globalCompositeOperation = op
    if (style) { c.fillStyle = style; c.fill() }
    return q
  }
  stroke (p, id, w = 1, close = false, col) {
    const c = this.c; const q = this.wob(p, id); this.trace(q, close)
    c.strokeStyle = col || this.line; c.lineWidth = this.w * w; c.stroke()
  }
  tint (p, style) { this.trace(p, true); this.c.fillStyle = style; this.c.fill() }
}

/* ---------- geometry ---------- */
/* a limb: centreline through three joints with a rounded elbow, and a width along it */
function limb (A, B, C, w0, w1, w2, round = 0.42, n = 15) {
  const pts = []; const p = mid(A, B, 1 - round); const q = mid(B, C, round)
  const la = 0.36; const lb = 0.64
  for (let i = 0; i <= n; i++) {
    const t = i / n
    if (t < la) pts.push(mid(A, p, t / la))
    else if (t < lb) { const k = (t - la) / (lb - la); pts.push(mid(mid(p, B, k), mid(B, q, k), k)) } else pts.push(mid(q, C, (t - lb) / (1 - lb)))
  }
  const N = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)]; const b = pts[Math.min(n, i + 1)]; const dx = b[0] - a[0]; const dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l] })
  const W = pts.map((_, i) => { const t = i / n; return (t < 0.5 ? lerp(w0, w1, t * 2) : lerp(w1, w2, t * 2 - 1)) / 2 })
  const side = k => {
    const out = []; const o = pts.map((s, i) => [s[0] + N[i][0] * W[i] * k, s[1] + N[i][1] * W[i] * k])
    for (let i = 0; i <= n; i++) {
      if (i && out.length) { const a = pts[i - 1]; const b = pts[i]; const l = out[out.length - 1]; if ((o[i][0] - l[0]) * (b[0] - a[0]) + (o[i][1] - l[1]) * (b[1] - a[1]) < 0) continue }
      out.push(o[i])
    }
    return out
  }
  return { pts, N, W, n, side, band: (a, b) => side(a).concat(side(b).reverse()), at: t => { const i = clamp(t, 0, 0.9999) * n; const k = Math.floor(i); return { p: mid(pts[k], pts[k + 1], i - k), n: N[k], w: W[k] } } }
}
function cut (L, t0, t1, grow = 0) { // part of a limb, as a closed shape
  const a = []; const b = []; const m = 7
  for (let i = 0; i <= m; i++) { const s = L.at(lerp(t0, t1, i / m)); a.push([s.p[0] + s.n[0] * (s.w + grow), s.p[1] + s.n[1] * (s.w + grow)]); b.push([s.p[0] - s.n[0] * (s.w + grow), s.p[1] - s.n[1] * (s.w + grow)]) }
  return { a, b, poly: a.concat(b.slice().reverse()) }
}
/* fluffy band: walks round a shape and bulges */
function fluff (poly, bump = 1.05, step = 2.1) {
  const out = []; const n = poly.length; let cx = 0; let cy = 0
  for (const p of poly) { cx += p[0] / n; cy += p[1] / n }
  let carry = 0; let k = 0
  for (let i = 0; i < n; i++) {
    const a = poly[i]; const b = poly[(i + 1) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = carry
    while (s < l) {
      const p = mid(a, b, s / l); let nx = b[1] - a[1]; let ny = a[0] - b[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl
      if ((p[0] - cx) * nx + (p[1] - cy) * ny < 0) { nx = -nx; ny = -ny }
      const h = k++ % 2 ? bump * (0.75 + 0.5 * Math.abs(Math.sin(k * 12.9))) : -0.12
      out.push([p[0] + nx * h, p[1] + ny * h]); s += step / 2
    }
    carry = s - l
  }
  return out
}

const RED = '#d0101b'; const RED_D = '#8f0711'; const FUR = '#fbf6ec'; const FUR_D = '#d9cdbd'; const BOOT = '#17110f'; const GOLD = '#f2b233'

/* ---------- the man ---------- */
const K = new Ink()
const S = { L: null }

function drawShoe (at, ang, face, suit, id, front, far) {
  const c = K.c; c.save(); c.translate(at[0], at[1]); c.rotate(-ang * RAD * face); c.scale(face, 1)
  if (front) {
    const w = suit ? 5.6 : 5.2; const h = suit ? 7.4 : 6
    const p = [[-w * 0.72, -1], [-w, 2.4], [-w * 1.02, h - 1], [-w * 0.7, h], [w * 0.7, h], [w * 1.02, h - 1], [w, 2.4], [w * 0.72, -1]]
    K.fill(p, id, suit ? BOOT : S.tone); K.stroke(p, id, 1)
    K.stroke([[-w * 0.98, h - 2], [0, h - 1.5], [w * 0.98, h - 2]], id + 1, 0.8)
    if (!suit) { K.stroke([[-1.9, 0.6], [1.9, 1.1]], id + 2, 0.7); K.stroke([[-2.1, 2.1], [2, 2.6]], id + 3, 0.7) }
  } else if (suit) {
    const p = [[-4.7, -3], [-4.9, 1.5], [-5.5, 4.8], [-5.2, 6.2], [2, 6.3], [9.8, 6.2], [10.7, 4.6], [9.4, 2], [6, 0.4], [4.3, -3]]
    K.fill(p, id, BOOT); c.fillStyle = 'rgba(255,255,255,.14)'; K.tint([[3.6, 0], [6.6, 1.6], [8.4, 3], [6, 2.6], [3.8, 1.6]], 'rgba(255,255,255,.16)')
    K.stroke(p, id, 1, true); K.stroke([[-5.3, 4.5], [2, 4.6], [10.2, 4.4]], id + 1, 0.75)
  } else {
    const p = [[-3.9, -2.4], [-4.7, 0.6], [-5, 3.4], [-4.8, 5.4], [1, 5.6], [9.2, 5.4], [10.6, 4.3], [9.9, 2.4], [7.2, 1.1], [4.6, -0.2], [3.4, -2.2]]
    K.fill(p, id, S.tone); K.stroke(p, id, 1, true)
    K.stroke([[-4.9, 3.6], [1, 3.8], [6.6, 3.6], [10.2, 3.5]], id + 1, 0.8)
    K.stroke([[3.2, 0.9], [4.9, -0.9]], id + 2, 0.7); K.stroke([[4.6, 1.6], [6.3, 0.1]], id + 3, 0.7)
    K.stroke([[7.6, 1.4], [7.2, 2.6], [7.9, 3.6]], id + 4, 0.65)
  }
  c.restore()
}

function drawLeg (H, L, face, suit, id, front, far) {
  const [a, b, f] = L; const kn = add(H, [dir(a)[0] * face, dir(a)[1]], LEN.thigh); const an = add(kn, [dir(b)[0] * face, dir(b)[1]], LEN.shin)
  drawShoe(an, f, face, suit, id + 40, front, far)
  const T = suit ? limb(H, kn, an, 13.4, 11, 8.6) : limb(H, kn, an, 14.2, 12, 11)
  const body = T.band(1, -1)
  K.fill(body, id, suit ? S.red : S.tone)
  if (suit) { K.tint(T.band(-0.2, -1), 'rgba(70,0,8,.34)') }
  const s1 = T.side(1); const s2 = T.side(-1)
  K.stroke(s1, id, 1); K.stroke(s2, id + 3, 1)
  if (suit) {
    const b0 = cut(T, 0.66, 1, 0.5); K.fill(b0.poly, id + 5, BOOT); K.stroke(b0.a, id + 5, 1); K.stroke(b0.b, id + 6, 1)
    const fu = fluff(cut(T, 0.6, 0.7, 1.1).poly); K.fill(fu, id + 7, FUR); K.stroke(fu, id + 7, 0.6, true, S.furLine)
  } else {
    K.stroke([s1[s1.length - 1], mid(s1[s1.length - 1], s2[s2.length - 1]), s2[s2.length - 1]], id + 8, 1)
    const h = cut(T, 0.9, 0.915); K.stroke([h.a[0], mid(h.a[0], h.b[0]), h.b[0]], id + 9, 0.6)
    const k = T.at(0.5); K.stroke([[k.p[0] + k.n[0] * k.w * 0.95, k.p[1] + k.n[1] * k.w * 0.95], [k.p[0] + k.n[0] * k.w * 0.3, k.p[1] + k.n[1] * k.w * 0.3 + 0.8]], id + 10, 0.7)
  }
  return { kn, an }
}

const HANDS = {
  relax: { o: [[-2.3, -0.6], [-2.8, 2.2], [-2.7, 5], [-2.2, 7.4], [-1.2, 8.8], [0.3, 9.1], [1.5, 8.3], [2.2, 6.6], [2.5, 4.9], [3.7, 5.5], [4.3, 4.3], [3.8, 2.4], [2.6, 0.6], [2.2, -0.6]], l: [[[-1.2, 8.4], [-1, 5.8]], [[0.3, 8.8], [0.4, 6]]] },
  fist: { o: [[-2.3, -0.6], [-3.3, 1.8], [-3.6, 4.4], [-2.6, 6.4], [-0.2, 7], [2.4, 6.5], [3.6, 4.6], [3.5, 2], [2.3, -0.6]], l: [[[-1.8, 6.4], [-1.7, 4.3]], [[0, 6.8], [0, 4.5]], [[1.8, 6.4], [1.7, 4.4]], [[3.2, 2.4], [0.8, 3.2], [-0.8, 2.9]]] },
  open: { o: [[-2.2, -0.6], [-3, 2.4], [-4.9, 5.6], [-6.1, 8.1], [-5, 8.8], [-3.3, 6.4], [-3, 9.4], [-2.7, 11.2], [-1.4, 11.2], [-1.2, 8.6], [-0.4, 11.4], [0.9, 11.8], [1.4, 8.8], [2.8, 10.6], [3.8, 9.9], [3, 6.4], [3.5, 4.8], [5.8, 4.2], [6.4, 2.9], [4.4, 2.2], [2.5, 0.6], [2.2, -0.6]], l: [[[-1.6, 4.2], [0.8, 4.8]]] },
  point: { o: [[-2.3, -0.6], [-3.2, 1.8], [-3.4, 4.6], [-2.4, 6.2], [-0.4, 6.4], [0.2, 9.2], [0.6, 11.8], [1.9, 11.8], [2.1, 8.6], [2.8, 5.8], [4.8, 5.2], [4.6, 3.6], [2.7, 1.4], [2.2, -0.6]], l: [[[-1.9, 6], [-1.6, 4.2]], [[-0.4, 6.2], [-0.2, 4.4]]] }
}
const MITT = {
  relax: [[-2.9, -1], [-3.6, 2.4], [-3.4, 6], [-1.9, 8.6], [0.6, 8.9], [2.4, 7.2], [2.8, 5], [4.6, 5.4], [5, 3.6], [3.9, 1.4], [2.8, -1]],
  open: [[-2.9, -1], [-4, 2.6], [-4, 7], [-2.2, 10.3], [0.6, 10.6], [2.6, 8.4], [2.9, 5.4], [5.4, 6], [6.5, 4.4], [4.8, 1.8], [2.8, -1]],
  fist: [[-2.9, -1], [-4, 1.8], [-4.1, 5], [-2.6, 7.2], [0.2, 7.7], [3, 6.9], [4.1, 4.6], [3.8, 1.6], [2.8, -1]]
}
function drawHand (W, ang, face, kind, suit, id, flip = 1) {
  const c = K.c; c.save(); c.translate(W[0], W[1]); c.rotate(-ang * RAD * face); c.scale(face * flip, 1)
  const phone = kind === 'phone' || kind === 'phoneUp'
  const g = phone ? 'fist' : kind
  if (phone) {
    c.save(); c.translate(1.2, kind === 'phoneUp' ? 6.6 : 4.8); c.rotate((kind === 'phoneUp' ? 8 : -22) * RAD)
    const p = [[-3.4, -7], [-3.7, 0], [-3.4, 7.2], [3.4, 7.2], [3.7, 0], [3.4, -7]]
    const r = [[-3.6, -6.4], [-3.6, 6.4], [-3, 7.2], [3, 7.2], [3.6, 6.4], [3.6, -6.4], [3, -7.2], [-3, -7.2]]
    K.fill(r, id + 9, S.screen || 'rgba(255,255,255,.16)'); K.stroke(r, id + 9, 0.9, true); K.stroke([[-1, -5.8], [1, -5.8]], id + 10, 0.7)
    void p; c.restore()
  }
  if (suit) { const o = MITT[g] || MITT.fist; K.fill(o, id, BOOT); K.stroke(o, id, 1); K.tint([[-2.6, 2], [-2.4, 6], [-1.4, 5.6], [-1.6, 2]], 'rgba(255,255,255,.12)') } else {
    const h = HANDS[g] || HANDS.relax; K.fill(h.o, id, S.tone); K.stroke(h.o, id, 1); h.l.forEach((l, i) => K.stroke(l, id + 2 + i, 0.7))
  }
  c.restore()
}

function cap (H, L, r, q) { // rounded shoulder end for a sleeve
  const n = L.N[0]; const d = [-n[1], n[0]]; const out = []
  for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; out.push([H[0] - n[0] * r * Math.cos(a) - d[0] * r * q * Math.sin(a), H[1] - n[1] * r * Math.cos(a) - d[1] * r * q * Math.sin(a)]) }
  return out
}
/* sh = { neck, top, pit } joins a front-view sleeve to the shoulder line */
function drawArm (H, A, face, suit, id, hand, wrist, sh, flip = 1) {
  const [a, b] = A; const el = add(H, [dir(a)[0] * face, dir(a)[1]], LEN.upper); const wr = add(el, [dir(b)[0] * face, dir(b)[1]], LEN.fore)
  drawHand(wr, b + wrist, face, hand, suit, id + 20, flip)
  const sleeve = (T, i, hem) => {
    const k = flip * (sh ? 1 : face); const O = T.side(k); const I = T.side(-k); const up = Math.abs(((a % 360) + 360) % 360 > 180 ? 360 - ((a % 360) + 360) % 360 : a) > 62
    let o; let n
    if (sh) { o = [sh.neck, sh.top].concat(O.slice(up ? 3 : 2)); n = up ? [sh.pit].concat(I.slice(4)) : I.slice(Math.round(I.length * (suit ? 0.24 : 0.34))) } else { o = O.slice(1); n = I.slice(1) }
    K.fill(sh ? o.concat(n.slice().reverse()) : o.concat(n.slice().reverse()).concat(cap(H, T, T.W[0], suit ? 0.45 : 0.12)), i, suit ? S.red : S.tone)
    if (suit) K.tint(T.band(-0.15 * k, -k).slice(2, -2), 'rgba(70,0,8,.3)')
    K.stroke(o, i, 1); K.stroke(n, i + 2, 1); if (hem) hem(O, I)
  }
  if (suit) {
    const T = limb(H, el, wr, 11.4, 10, 8.8, 0.4); sleeve(T, id)
    const fu = fluff(cut(T, 0.84, 1, 1.2).poly); K.fill(fu, id + 4, FUR); K.stroke(fu, id + 4, 0.6, true, S.furLine)
  } else {
    const T = limb(H, el, wr, 7.4, 6.4, 4.7, 0.36); const f = q => q.slice(Math.round(q.length * 0.3))
    K.fill(f(T.side(1)).concat(f(T.side(-1)).reverse()), id, S.tone); K.stroke(f(T.side(1)), id, 1); K.stroke(f(T.side(-1)), id + 2, 1)
    const e2 = mid(H, el, 0.74); const sl = limb(H, mid(H, el, 0.4), e2, 11.4, 12, 12.4, 0.3, 10)
    sleeve(sl, id + 4, (O, I) => {
      const u = O[O.length - 1]; const v = I[I.length - 1]; const d = dir(a); const bow = (p, q, w, j) => K.stroke([p, [mid(p, q)[0] + d[0] * 0.9 * face, mid(p, q)[1] + d[1] * 0.9], q], id + j, w)
      bow(u, v, 1, 8); bow(O[O.length - 3], I[I.length - 3], 0.6, 9)
    })
  }
  return { el, wr }
}

/* torso space: u along the spine (0 hip, 1 neck), v across it */
function spine (P, face) {
  const L = LEN.torso; const l = P.lean * RAD; const top = [Math.sin(l) * L * face, -Math.cos(l) * L]
  const nx = Math.cos(l); const ny = Math.sin(l) * face
  const c = [top[0] / 2 + nx * P.bend * 2 * face, top[1] / 2 + ny * P.bend * 2]
  return (u, v) => {
    let p; let t
    if (u < 0) { t = [c[0], c[1]]; p = [t[0] * u * 2, t[1] * u * 2] } else {
      const k = 1 - u; p = [2 * k * u * c[0] + u * u * top[0], 2 * k * u * c[1] + u * u * top[1]]
      t = [2 * k * c[0] + 2 * u * (top[0] - c[0]), 2 * k * c[1] + 2 * u * (top[1] - c[1])]
    }
    const m = Math.hypot(t[0], t[1]) || 1
    return [p[0] + (-t[1] / m) * v * face, p[1] + (t[0] / m) * v * face]
  }
}
export function spider (c, x, y, s, col, legW = 0.5) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = col; c.lineWidth = legW; c.lineJoin = c.lineCap = 'round'
  c.beginPath(); c.ellipse(0, 1.5, 1.15, 1.7, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -0.8, 0.8, 0.85, 0, 0, TAU); c.fill()
  for (const m of [-1, 1]) for (const [ax, ay, bx, by, ex, ey] of [[0.6, -1.1, 2.5, -3, 2.1, -5], [0.7, -0.7, 3.4, -1.7, 4.3, -3], [0.7, -0.3, 3.3, 0.9, 4.2, 2.6], [0.6, 0.1, 2.4, 2.4, 2.2, 4.9]]) { c.beginPath(); c.moveTo(ax * m, ay); c.lineTo(bx * m, by); c.lineTo(ex * m, ey); c.stroke() }
  c.restore()
}

function drawTorso (P, face, suit, id) {
  const T = spine(P, face); const c = K.c; const v = P.view; const fr = v === 'front' || v === 'back'
  if (suit) {
    const back = fr ? [[-0.36, -15.6], [-0.12, -13.8], [0.14, -12.6], [0.4, -12.8], [0.66, -13.6], [0.84, -13], [0.95, -9], [1.01, -5]] : [[-0.34, -14.8], [-0.1, -13], [0.14, -12], [0.42, -12.2], [0.7, -12.6], [0.88, -10.4], [0.98, -6], [1.02, -4.2]]
    const fro = fr ? back.map(([u, q]) => [u, -q]) : [[-0.34, 14.4], [-0.1, 13], [0.14, 12.2], [0.4, 11.9], [0.66, 10.8], [0.86, 8.2], [0.98, 5], [1.02, 4]]
    const B = back.map(q => T(...q)); const F = fro.map(q => T(...q)); const poly = B.concat(F.slice().reverse())
    const q = K.fill(poly, id, S.red)
    c.save(); K.trace(q, true); c.clip()
    // the web, knitted in
    const e = v === 'back' ? T(0.62, 0) : fr ? T(0.66, 0) : T(0.66, 5.5)
    c.strokeStyle = 'rgba(92,2,12,.62)'; c.lineWidth = 0.42
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + 0.2; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[0] + Math.cos(a) * 60, e[1] + Math.sin(a) * 60); c.stroke() }
    for (let r = 5; r < 50; r += 4.4 + r * 0.05) { c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU + 0.2; const x = e[0] + Math.cos(a) * r; const y = e[1] + Math.sin(a) * r; if (!i) c.moveTo(x, y); else { const h = a - TAU / 28; c.quadraticCurveTo(e[0] + Math.cos(h) * r * 0.86, e[1] + Math.sin(h) * r * 0.86, x, y) } } c.stroke() }
    K.tint(F.concat(fro.map(([u, q2]) => T(u, q2 - (fr ? 6.5 : 6))).reverse()), 'rgba(70,0,8,.3)')
    c.restore()
    K.stroke(B, id, 1); K.stroke(F, id + 2, 1)
    // belt
    const bl = [T(0.07, -13.2), T(0.06, 0), T(0.07, 13.2), T(0.2, 12.9), T(0.19, 0), T(0.2, -12.9)]
    c.save(); K.trace(q, true); c.clip(); K.tint(bl, BOOT); c.restore()
    K.stroke([T(0.07, -13), T(0.06, 0), T(0.07, 13)], id + 4, 0.55); K.stroke([T(0.2, -12.6), T(0.19, 0), T(0.2, 12.6)], id + 5, 0.55)
    if (v !== 'back') {
      const w = fr ? 0 : 7.6; const pl = [T(0.98, w * 0.5 - 1.8), T(0.6, w - 2), T(0.24, w - 2), T(0.24, w + 2), T(0.6, w + 2), T(0.98, w * 0.5 + 2)]
      if (!fr) { const f1 = fluff(pl, 0.7); K.fill(f1, id + 6, FUR); K.stroke(f1, id + 6, 0.5, true, S.furLine) }
      const sk = [T(0.03, w - 1.9), T(-0.16, w - 2), T(-0.3, w - 2.1), T(-0.3, w + 2.1), T(-0.16, w + 2), T(0.03, w + 1.9)]
      if (!fr) { const f2 = fluff(sk, 0.7); K.fill(f2, id + 7, FUR); K.stroke(f2, id + 7, 0.5, true, S.furLine) }
      const bk = [T(0.03, w - 3.6), T(0.03, w + 3.6), T(0.24, w + 3.6), T(0.24, w - 3.6)]
      c.fillStyle = GOLD; c.beginPath(); bk.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.fillStyle = BOOT; const bi = [T(0.085, w - 1.8), T(0.085, w + 1.8), T(0.185, w + 1.8), T(0.185, w - 1.8)]; c.beginPath(); bi.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill()
      if (fr) spider(c, e[0], e[1], 1.5, FUR, 0.55); else spider(c, T(0.68, 1.4)[0], T(0.68, 1.4)[1], 1, FUR, 0.6)
    } else spider(c, e[0], e[1], 2.2, FUR, 0.5)
    // fur hem and collar
    const W = fr ? 15.9 : 15.1
    const hem = fluff([T(-0.38, -W), T(-0.41, -W / 2), T(-0.42, 0), T(-0.41, W / 2), T(-0.38, W), T(-0.24, W - 0.9), T(-0.27, 0), T(-0.24, -W + 0.9)], 1.1); K.fill(hem, id + 8, FUR); K.stroke(hem, id + 8, 0.6, true, S.furLine)
    const col = fluff([T(0.93, -8), T(0.89, -2), T(0.9, 4), T(0.95, 7.6), T(1.05, 5.4), T(1.06, 0), T(1.05, -6)], 1); K.fill(col, id + 9, FUR); K.stroke(col, id + 9, 0.6, true, S.furLine)
    return T
  }
  const back = fr ? [[-0.1, -13.8], [0.1, -13.2], [0.35, -12.8], [0.62, -13.3], [0.82, -13.6], [0.93, -10], [0.99, -5]] : [[-0.1, -13.6], [0.12, -13], [0.38, -12.4], [0.64, -12.8], [0.84, -11], [0.95, -6.6], [1, -4]]
  const fro = fr ? back.map(([u, q]) => [u, -q]) : [[-0.12, 13], [0.1, 12.8], [0.34, 12], [0.6, 11.2], [0.82, 9], [0.94, 5.8], [0.99, 3.6]]
  const B = back.map(q => T(...q)); const F = fro.map(q => T(...q)); const hem = [B[0], T(-0.135, -5), T(-0.14, 4), F[0]]
  K.fill(B.concat(F.slice().reverse()), id, S.tone); K.stroke(B, id, 1); K.stroke(F, id + 2, 1); K.stroke(hem, id + 4, 1)
  K.stroke([T(-0.06, fr ? -13.3 : -13.2), T(-0.095, 0), T(-0.075, fr ? 13.3 : 12.7)], id + 5, 0.55)
  K.stroke([T(1.0, fr ? -4.8 : -3.6), T(v === 'back' ? 0.985 : 0.93, fr ? 0 : 1.6), T(1, fr ? 4.8 : 3.8)], id + 6, 0.9)
  if (v !== 'back') {
    const px = fr ? 4.4 : 4.8; const pk = [T(0.74, px - 1.4), T(0.55, px - 1.5), T(0.505, px + 1), T(0.55, px + 3.6), T(0.74, px + 3.5)]
    K.stroke(pk, id + 7, 0.8); K.stroke([T(0.74, px - 1.4), T(0.735, px + 3.5)], id + 8, 0.8)
  }
  K.stroke([T(0.16, fr ? 11.6 : 11), T(0.2, fr ? 8.4 : 7.6)], id + 9, 0.65); K.stroke([T(0.1, fr ? 12 : 11.6), T(0.1, fr ? 9.6 : 9)], id + 10, 0.65)
  K.stroke([T(0.42, fr ? -11 : -10.6), T(0.36, fr ? -8.2 : -7.4)], id + 11, 0.65)
  return T
}

function drawHat (c, v, sway, id) {
  // origin at the neck, head about 17 tall
  const fr = v !== 'q'; const lx = fr ? -7.6 : -7.7; const rx = fr ? 7.6 : 7.1; const s = sway
  const tip = [(fr ? 11 : -13.6) + s * 0.5, -17 + Math.abs(s) * 0.12]
  const o = fr ? [[lx + 0.3, -13], [-6.2, -18.6], [-1.6, -23], [4.6, -24], [9.4, -21.4], [tip[0] + 1, tip[1] - 0.6], [tip[0] - 1.6, tip[1] + 1], [7.6, -18.4], [rx - 0.6, -13]] : [[rx - 0.4, -13.4], [5.4, -19], [0.4, -23.4], [-6, -23.6], [-11, -20.6], [tip[0] - 1, tip[1] - 0.6], [tip[0] + 1.8, tip[1] + 0.8], [-9, -17.6], [lx, -13]]
  K.fill(o, id, S.red); K.tint(fr ? [[4, -23.6], [9.4, -21], [10.4, -17.6], [7.4, -18], [7, -13.4], [3.4, -13.4]] : [[-1, -13.4], [-3, -18.4], [-9, -20], [-11.8, -18], [-9, -17.4], [-7.4, -13.4]], 'rgba(70,0,8,.32)')
  K.stroke(o, id, 1); K.stroke(fr ? [[-1, -20.6], [2.4, -20.2], [4.4, -18.4]] : [[1.6, -20], [-2, -20], [-4.4, -18.2]], id + 1, 0.6)
  const br = fluff(fr ? [[lx - 0.9, -11.2], [lx - 0.4, -14.4], [0, -15.8], [rx + 0.4, -14.4], [rx + 0.9, -11.2], [0, -12.6]] : [[lx - 1, -10.6], [lx - 0.5, -14], [0, -15.6], [rx + 0.4, -15], [rx + 0.9, -12.2], [0, -12.2]], 1); K.fill(br, id + 2, FUR); K.stroke(br, id + 2, 0.6, true, S.furLine)
  const pm = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; const r = i % 2 ? 3.5 : 2.7; pm.push([tip[0] + Math.cos(a) * r, tip[1] + 1.6 + Math.sin(a) * r]) } K.fill(pm, id + 3, FUR); K.stroke(pm, id + 3, 0.6, true, S.furLine)
}

function drawHead (N, P, face, suit, id) {
  const c = K.c; const v = P.view; c.save(); c.translate(N[0], N[1]); c.rotate(P.headA * RAD * face); c.scale(face, 1)
  const lx = P.lookX * 0.9; const ly = P.lookY * 0.8; const E = P.eyes; const M = P.mouth; const edge = K.line; const ink = S.feat || edge; const neck = S.feat ? '#eecdb6' : S.tone; const ear = S.feat ? S.skin : S.tone; const mop = S.hair || (S.feat ? '#8a4f2c' : S.tone); const br = P.brow; const hat = P.hat === 1 || (suit && P.hat !== 0) // 1 = he kept it, 0 = he lost it
  const eye = (x, y) => {
    if (E === 'shut') return K.stroke([[x - 1.3, y - 0.2], [x, y + 0.6], [x + 1.3, y - 0.2]], id + 61 + x, 0.85)
    if (E === 'down') { K.stroke([[x - 1.2, y + 0.1], [x, y + 0.5], [x + 1.2, y + 0.2]], id + 61 + x, 0.85); return K.stroke([[x, y + 0.6], [x + 0.1, y + 1.3]], id + 63 + x, 0.7) }
    if (E === 'wide') { const o = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; o.push([x + Math.cos(a) * 1.75, y + Math.sin(a) * 2.05]) } K.stroke(o, id + 61 + x, 0.75, true); c.fillStyle = ink; c.beginPath(); c.arc(x + lx * 0.7, y + ly * 0.8, 0.72, 0, TAU); return c.fill() }
    c.fillStyle = ink; c.beginPath(); c.ellipse(x, y, 0.82, 1.18, 0, 0, TAU); c.fill()
  }
  if (v === 'back') {
    const nk = [[-3.6, 1.5], [-3.4, -3], [3.4, -3], [3.6, 1.5]]; K.fill(nk, id, neck); K.stroke([[-3.7, 1.4], [-3.4, -3.4]], id + 1, 1); K.stroke([[3.7, 1.4], [3.4, -3.4]], id + 2, 1)
    for (const m of [-1, 1]) { const e = [[m * 6.2, -9.6], [m * 7.9, -9.8], [m * 8, -7.4], [m * 6.2, -6.2]]; K.fill(e, id + 3 + m, ear); K.stroke(e, id + 3 + m, 0.9) }
    const h = [[-5.9, -4.8], [-6.9, -9], [-6.6, -13.4], [-3.8, -16.8], [0.4, -17.6], [4.4, -16.4], [6.8, -13], [6.9, -8.8], [5.9, -4.6], [3.6, -3.4], [1.8, -4.4], [0, -3.2], [-2, -4.3], [-3.8, -3.3]]
    K.fill(h, id + 6, mop); K.stroke(h, id + 6, 1, true)
    if (!hat) { K.stroke([[0.8, -14.6], [2.6, -11], [2.4, -7]], id + 7, 0.65); K.stroke([[-1.4, -14.8], [-2.6, -11.4], [-2.2, -7.4]], id + 8, 0.65); K.stroke([[4.4, -12.4], [4.8, -9.4], [4.2, -6.6]], id + 9, 0.6); K.stroke([[-4.4, -12.6], [-4.8, -9.6], [-4.1, -6.8]], id + 10, 0.6) } else for (const [x, l] of [[-4.2, 0], [-2.2, 0.7], [0, 0.2], [2.1, 0.8], [4.1, 0.1]]) K.stroke([[x, -9.6], [x * 1.04, -7.4], [x * 0.96, -5 + l * 0.6]], id + 7 + x, 0.7)
  } else if (v === 'front') {
    const nk = [[-3.4, 1.6], [-3.2, -3], [3.2, -3], [3.4, 1.6]]; K.fill(nk, id, neck); K.stroke([[-3.5, 1.2], [-3.2, -2.6]], id + 1, 1); K.stroke([[3.5, 1.2], [3.2, -2.6]], id + 2, 1)
    for (const m of [-1, 1]) { const e = [[m * 6.1, -9.8], [m * 7.9, -10], [m * 7.9, -7.4], [m * 6, -6.4]]; K.fill(e, id + 3 + m, ear); K.stroke(e, id + 3 + m, 0.9) }
    const f = [[-6.4, -12.6], [-6.5, -8.6], [-5.6, -4.8], [-3.2, -2], [0, -1.1], [3.2, -2], [5.6, -4.8], [6.5, -8.6], [6.4, -12.6], [0, -16.2]]; K.fill(f, id + 5, S.skin || S.tone); K.stroke(f.slice(0, 9), id + 5, 1); K.line = ink // eyes, nose and mouth can be darker than his outline
    eye(-2.55 + lx, -8.7 + ly); eye(2.55 + lx, -8.7 + ly)
    const bo = br < 0 ? br : br * 0.45; const bi = br < 0 ? br * 1.4 : br * 1.05 // worried or pleased: the inner ends go up. cross: they come down
    K.stroke([[-4 + lx, -11.2 - bo], [-2.6 + lx, -11.7 - br * 0.9], [-1.2 + lx, -11.2 - bi]], id + 12, 0.95); K.stroke([[4 + lx, -11.2 - bo], [2.6 + lx, -11.7 - br * 0.9], [1.2 + lx, -11.2 - bi]], id + 13, 0.95)
    K.stroke([[0.1 + lx * 1.4, -8.4 + ly], [1.5 + lx * 1.5, -6.7 + ly], [0.2 + lx * 1.5, -6 + ly], [-0.5 + lx * 1.5, -6.3 + ly]], id + 14, 0.85)
    const my = -3.9 + ly * 0.8; const mx = lx * 1.1
    if (M === 'yell' || M === 'oh') { const r = M === 'yell' ? [2.3, 1.9] : [1, 1.15]; const o = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; o.push([mx + Math.cos(a) * r[0], my + 0.1 + Math.sin(a) * r[1]]) } K.stroke(o, id + 15, 0.9, true) } else if (M === 'grin' || M === 'grit') { const o = M === 'grin' ? [[mx - 3, my - 1.5], [mx, my - 0.5], [mx + 3, my - 1.5], [mx + 2.1, my + 0.7], [mx, my + 1.7], [mx - 2.1, my + 0.7]] : [[mx - 2.5, my - 0.9], [mx + 2.5, my - 0.9], [mx + 1.9, my + 0.9], [mx, my + 1.3], [mx - 1.9, my + 0.9]]; K.stroke(o, id + 15, 0.85, true); if (M === 'grit') K.stroke([[mx, my - 0.8], [mx, my + 1.1]], id + 16, 0.6) } else K.stroke(M === 'smile' ? [[mx - 2.2, my - 0.5], [mx, my + 0.8], [mx + 2.2, my - 0.5]] : M === 'smirk' ? [[mx - 1.6, my + 0.3], [mx + 0.6, my + 0.4], [mx + 2.3, my - 0.7]] : M === 'wavy' ? [[mx - 2, my], [mx - 0.8, my - 0.5], [mx + 0.6, my + 0.4], [mx + 2, my - 0.1]] : [[mx - 1.6, my], [mx, my + 0.15], [mx + 1.6, my]], id + 15, 0.9)
    const h = [[-6.7, -9.4], [-7.3, -13], [-5.4, -16.2], [-2.6, -17.6], [-1.4, -19.2], [0.8, -17.8], [3.6, -18.2], [6, -15.8], [7.2, -12.8], [6.7, -9.4], [5.5, -12.2], [3.4, -13.4], [1.6, -12.7], [-0.6, -14], [-2.6, -12.8], [-4.6, -13.2], [-5.7, -11.8]]
    K.line = edge; K.fill(h, id + 17, mop); K.stroke(h, id + 17, 1, true)
    if (!hat) { K.stroke([[-3.6, -15.8], [-1.2, -16.2], [0.8, -14.8]], id + 18, 0.65); K.stroke([[1.6, -16.4], [3.8, -15.8], [5.2, -13.8]], id + 19, 0.65) }
  } else {
    const nk = [[-3.7, 1.8], [-3.4, -4], [2.6, -4], [3, 1.6]]; K.fill(nk, id, neck); K.stroke([[-3.7, 1.2], [-3.3, -4.6]], id + 1, 1); K.stroke([[3, 1.2], [2.6, -2.6]], id + 2, 1)
    const f = [[5.8, -13.6], [6.7, -11.6], [6.5, -9.9], [7.7, -8.5], [9.2, -7.2], [8.6, -6.2], [7, -6.1], [6.9, -5], [6.9, -3.6], [5.9, -2.1], [3.6, -1.8], [1.2, -2.8], [-1.6, -4.6], [-4.6, -5], [-6.4, -9], [-4, -15], [1.4, -16.4]]
    K.fill(f, id + 5, S.skin || S.tone); K.stroke(f.slice(0, 13), id + 5, 1); K.line = ink
    eye(4.5 + lx * 0.5, -9.2 + ly); K.stroke([[3 + lx * 0.4, -11.5 - br * 0.8], [4.6 + lx * 0.4, -12 - br * 0.8], [6 + lx * 0.3, -11.6 - br * 0.3 - (br < 0 ? br : 0)]], id + 12, 0.95)
    if (M === 'yell' || M === 'oh') { const r = M === 'yell' ? [1.7, 1.5] : [0.8, 1]; const o = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; o.push([4.9 + Math.cos(a) * r[0], -4.3 + Math.sin(a) * r[1]]) } K.stroke(o, id + 15, 0.9, true) } else if (M === 'grin' || M === 'grit') { K.stroke([[2.8, -5], [6.6, -5.2], [6.1, -3.6], [4.4, -3.2], [3, -3.8]], id + 15, 0.85, true) } else K.stroke(M === 'smile' || M === 'smirk' ? [[3, -5], [4.6, -4], [6.6, -4.9]] : [[4, -4.5], [5.2, -4.4], [6.7, -4.7]], id + 15, 0.9)
    const h = [[5.4, -12.6], [7.6, -14.6], [6.6, -16.6], [4.4, -17.2], [3, -18.8], [0.4, -17.8], [-2.6, -18.2], [-5.6, -16.4], [-7.6, -13], [-7.8, -9], [-6.6, -5.6], [-4.4, -4], [-2.6, -4.6], [-2.4, -6.4], [-2.6, -9.6], [-0.4, -11], [1, -9.4], [1.4, -11.4], [3, -13]]
    K.line = edge; K.fill(h, id + 17, mop); K.stroke(h, id + 17, 1, true)
    const er = [[1, -9.2], [-0.8, -10.4], [-2.4, -8.8], [-1.6, -6.6], [0.2, -6.4]]; K.line = ink; K.fill(er, id + 20, S.skin || S.tone); K.stroke(er, id + 20, 0.9); K.stroke([[-0.2, -8.8], [-1.2, -8.2], [-0.6, -7.4]], id + 21, 0.6); K.line = edge
    if (!hat) { K.stroke([[3.6, -15.4], [0.8, -15.8], [-2.4, -14.2]], id + 18, 0.65); K.stroke([[-3.6, -15.2], [-5.6, -12], [-5.4, -8.4]], id + 19, 0.65); K.stroke([[-1.4, -13], [-3.8, -11.2], [-4.2, -7.6]], id + 22, 0.6) }
  }
  if (hat) drawHat(c, v === 'q' ? 'q' : 'front', P.hatSway, id + 30)
  c.restore()
}

function figure (P, face, suit) {
  const v = P.view; const fr = v === 'front' || v === 'back'; const c = K.c
  c.save(); c.rotate(P.rot * RAD * face)
  const T = spine(P, face); const sh = 0.86
  if (fr) {
    const J = s => ({ neck: T(0.985, 5.4 * s), top: T(0.955, 9.4 * s), pit: T(0.62, 12.9 * s) })
    const A = () => { drawArm(T(sh, -11.2), P.aF, 1, suit, 100, P.hF, P.wF, J(-1), -1); drawArm(T(sh, 11.2), P.aN, 1, suit, 200, P.hN, P.wN, J(1), 1) }
    if (!P.armOver) A()
    drawLeg([-6.4, -1], P.lF, 1, suit, 300, true); drawLeg([6.4, -1], P.lN, 1, suit, 400, true)
    drawTorso(P, 1, suit, 500)
    if (P.armOver && v !== 'back') A()
    drawHead(T(1.02, 0), P, 1, suit, 600)
    if (P.armOver && v === 'back') A()
  } else {
    drawArm(T(sh, 4.4), P.aF, face, suit, 100, P.hF, P.wF, null)
    drawLeg([2.6 * face, 0], P.lF, face, suit, 300, false, true); drawLeg([-2.4 * face, 0], P.lN, face, suit, 400, false)
    drawTorso(P, face, suit, 500)
    if (P.armOver) drawHead(T(1.02, -0.4), P, face, suit, 600)
    drawArm(T(sh, -2.6), P.aN, face, suit, 200, P.hN, P.wN, null)
    if (!P.armOver) drawHead(T(1.02, -0.4), P, face, suit, 600)
  }
  c.restore()
}
/* how far below the hip his lowest shoe is, so he can stand on things */
export function reach (P) {
  const f = L => dir(L[0])[1] * LEN.thigh + dir(L[1])[1] * LEN.shin
  return Math.max(f(P.lF), f(P.lN)) + (P.view === 'front' || P.view === 'back' ? 6.4 : 5.6)
}

let bufA, bufB
const buf = (o, w, h) => { o = o || document.createElement('canvas'); if (o.width !== w || o.height !== h) { o.width = w; o.height = h } else { const c = o.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h) } return o }

/* draw(ctx, pose, { x, y, h, face, suit 0..1, bite:[x,y], line, tone, time, stand })
   x,y is where his feet are (stand) or where his hip is. h is his height in the units of ctx. */
export function draw (ctx, P, o = {}) {
  const { x = 0, y = 0, h = 300, face = 1, suit = 0, bite = [-6, -30], line = '#fff', time = 0, stand = true, tone = null, hair = null, skin = null, feat = null, skinOn = null, red = RED, amp = 0.3, weight = 0.95, alpha = 1, fps = 8, screen = null, furLine = null, rot = 0, win = null } = o
  const m = ctx.getTransform(); const dpr = Math.hypot(m.a, m.b); const s = h / 100; const [wx, wy, wx1, wy1] = win || [-78, -78, 78, 78] // the window is in his own units, from the hip
  const W = Math.ceil((wx1 - wx) * s * dpr); const H = Math.ceil((wy1 - wy) * s * dpr)
  if (W < 4 || W > 6000) return
  K.f = Math.floor(time * fps) % 4; K.line = line; K.w = weight; K.amp = amp
  S.tone = tone; S.hair = hair; S.screen = screen; S.furLine = furLine || FUR_D
  const b = Math.sin(time * 1.7) * 0.5 * P.breathe
  const Q = P.breathe ? { ...P, bend: P.bend + b * 0.35, aF: [P.aF[0] + b, P.aF[1] + b], aN: [P.aN[0] - b, P.aN[1] - b], headA: P.headA + b * 0.8 } : P
  const cy = stand ? -reach(Q) : 0
  const paint = (B, st) => {
    const c = B.getContext('2d'); c.setTransform(s * dpr, 0, 0, s * dpr, -wx * s * dpr, -wy * s * dpr); K.use(c)
    S.skin = (st && skinOn) || skin; S.feat = st || !skinOn ? feat : null // while he changes, the friendly face arrives with the suit
    S.red = typeof red === 'string' ? red : red(c, s * dpr); figure(Q, face, st)
  }
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x + P.x * s, y + (cy + P.y) * s); if (rot) ctx.rotate(rot)
  const put = B => ctx.drawImage(B, wx * s, wy * s, W / dpr, H / dpr)
  if (suit < 1) { bufA = buf(bufA, W, H); paint(bufA, false) }
  if (suit > 0) { bufB = buf(bufB, W, H); paint(bufB, true) }
  if (suit <= 0) put(bufA)
  else if (suit >= 1) put(bufB)
  else {
    // the colour spreads out from the bite, with ragged edges
    const R = suit * 132; const blob = c => { c.beginPath(); const n = 60; for (let i = 0; i <= n; i++) { const a = i / n * TAU; const r = R * (1 + 0.13 * Math.sin(a * 5 + time * 2) + 0.09 * Math.sin(a * 11 - time * 3.1) + 0.05 * Math.sin(a * 23 + 1)); const px = (bite[0] * face + Math.cos(a) * r) * s; const py = (bite[1] + Math.sin(a) * r) * s; i ? c.lineTo(px, py) : c.moveTo(px, py) } c.closePath() }
    ctx.save(); blob(ctx); ctx.rect(4000, -4000, -8000, 8000); ctx.clip('evenodd'); put(bufA); ctx.restore()
    ctx.save(); blob(ctx); ctx.clip(); put(bufB); ctx.restore()
  }
  ctx.restore()
}
/* where a part of him is, in the units of ctx: 'hN' near hand, 'hF' far hand, 'head', 'chest' (same options as draw) */
export function at (P, part, o = {}) {
  const { x = 0, y = 0, h = 300, face = 1, stand = true } = o; const s = h / 100; const fr = P.view === 'front' || P.view === 'back'
  const T = spine(P, fr ? 1 : face); let p
  if (part === 'head') p = T(1.38, 1)
  else if (part === 'chest') p = T(0.62, 2)
  else {
    const near = part === 'hN'; const a = near ? P.aN : P.aF; const f = fr ? 1 : face; const H = T(0.86, fr ? (near ? 11.2 : -11.2) : (near ? -2.6 : 4.4))
    const el = add(H, [dir(a[0])[0] * f, dir(a[0])[1]], LEN.upper); const wr = add(el, [dir(a[1])[0] * f, dir(a[1])[1]], LEN.fore); p = add(wr, [dir(a[1])[0] * f, dir(a[1])[1]], 4)
  }
  if (P.rot) { const r = P.rot * RAD * (fr ? 1 : face); p = [p[0] * Math.cos(r) - p[1] * Math.sin(r), p[0] * Math.sin(r) + p[1] * Math.cos(r)] }
  return [x + (P.x + p[0]) * s, y + ((stand ? -reach(P) : 0) + P.y + p[1]) * s]
}
