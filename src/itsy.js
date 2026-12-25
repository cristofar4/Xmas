/* Itsy: a real glass bauble with gold wire legs, two drawn eyes, and wings made of real fir trees */
import { clamp, lerp, img, RAD, elastic, rand } from './lib.js'

export const body = img('bauble.webp'); export const feathers = img('feathers.webp')
/* the ball inside the picture (fractions of its width) */
const B = { cx: 0.3699, cy: 0.6010, r: 0.3667, w: 1375, h: 1340 }
const CELL = 142.5; const FH = 525

export const load = () => Promise.all([body.load(), feathers.load()])

function wing (g, side, o, r) {
  const U = r * o.span; const k = o.wing; const f = o.flap
  const z = (o.raise || 0) * k; const a = [lerp(-78, 9, k) + f * 16 + z * 0.8, lerp(-60, 37, k) + f * 26 + z, lerp(-40, 50, k) + f * 34 + z]
  const L = [0.95, 1.3, 1.25].map(v => v * U * lerp(0.35, 1, k))
  const P = [[side * r * 0.35, -r * 0.25]]
  for (let i = 0; i < 3; i++) P.push([P[i][0] + Math.cos(a[i] * RAD) * L[i] * side, P[i][1] - Math.sin(a[i] * RAD) * L[i]])
  const at = t => { // smooth point along the bones
    const x = clamp(t) * 3; const i = Math.min(2, Math.floor(x)); const q = x - i
    const p0 = P[Math.max(0, i - 1)]; const p1 = P[i]; const p2 = P[i + 1]; const p3 = P[Math.min(3, i + 2)]
    return [0, 1].map(n => 0.5 * (2 * p1[n] + (p2[n] - p0[n]) * q + (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * q * q + (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * q * q * q))
  }
  const row = (n, len, wid, fan, alpha, seed, lift) => {
    for (let i = n - 1; i >= 0; i--) {
      const t = (i + 0.35) / n; const p = at(t); const e = rand(i * 3.1 + seed)
      const ang = lerp(2, fan + 11 + z * 0.42, Math.pow(t, 0.92)) * lerp(0.35, 1, k) + (e - 0.5) * 7 + Math.sin(o.t * 2.1 + i * 0.7) * 1.4 - f * 12 * t // 0 = straight down, + = outward
      const l = U * len(t) * (0.86 + e * 0.26) * lerp(0.5, 1, k); const w = U * wid * (0.9 + e * 0.25)
      g.save(); g.translate(p[0], p[1] - lift * r); g.rotate((180 - ang * side) * RAD); g.globalAlpha = o.alpha * alpha * clamp(k * 6)
      if (side < 0) g.scale(-1, 1)
      g.drawImage(feathers, ((i * 5 + seed) % 8) * CELL, 0, CELL, FH, -w / 2, -l, w, l); g.restore()
    }
  }
  row(17, t => 1.75 + 1.15 * Math.sin(Math.pow(t, 0.8) * 2.5), 0.62, 86, 1, 1, 0)
  row(13, t => 1.15 + 0.55 * t, 0.56, 82, 1, 4, 0.02)
  row(10, t => 0.72 + 0.2 * t, 0.46, 78, 1, 2, 0.06)
  // the leading edge: small branches laid along the bone, like a garland
  for (let i = 12; i >= 0; i--) {
    const t = (i + 0.1) / 13; const p = at(t); const q = at(t + 0.05); const e = rand(i * 7.7 + 3); const ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * side
    const l = U * lerp(0.78, 0.95, e) * lerp(0.4, 1, k); const w = U * 0.34
    g.save(); g.translate(p[0], p[1]); g.scale(side, 1); g.rotate((side > 0 ? ang : Math.atan2(q[1] - p[1], -(q[0] - p[0]))) + Math.PI / 2 + (e - 0.42) * 0.42); g.globalAlpha = o.alpha * clamp(k * 6)
    g.drawImage(feathers, ((i * 3 + 1) % 8) * CELL, 0, CELL, FH, -w / 2, -l, w, l); g.restore()
  }
}

function leg (g, side, i, o, r) {
  const k = elastic(clamp(o.legs * 1.7 - i * 0.18 - (side > 0 ? 0.09 : 0))); if (k <= 0.01) return
  const base = [-46, -14, 18, 48][i]; const wob = Math.sin(o.t * (o.fly ? 9 : 2.2) + i * 1.7 + side) * (o.fly ? 7 : 3)
  const a0 = base * RAD; const hx = Math.cos(a0) * r * 0.92 * side; const hy = Math.sin(a0) * r * 0.92
  const up = [-68, -44, -28, 4][i] + wob; const down = [28, 62, 78, 98][i] + wob * 0.6 + (o.fly ? 10 : 0)
  const l1 = r * [1.15, 1.05, 1.0, 0.98][i] * k; const l2 = r * [1.7, 1.55, 1.6, 1.75][i] * k; const l3 = r * 0.36 * k
  const kx = hx + Math.cos(up * RAD) * l1 * side; const ky = hy + Math.sin(up * RAD) * l1
  const fx = kx + Math.cos(down * RAD) * l2 * side; const fy = ky + Math.sin(down * RAD) * l2
  const tx = fx + Math.cos((down + 34) * RAD) * l3 * side; const ty = fy + Math.sin((down + 34) * RAD) * l3
  const path = () => { g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(kx - side * l1 * 0.06, ky - l1 * 0.1, lerp(kx, fx, 0.14), lerp(ky, fy, 0.14)); g.quadraticCurveTo(lerp(kx, fx, 0.6) + side * r * 0.06, lerp(ky, fy, 0.6), fx, fy); g.quadraticCurveTo(lerp(fx, tx, 0.7), lerp(fy, ty, 0.7), tx, ty) }
  g.lineCap = g.lineJoin = 'round'
  path(); g.lineWidth = r * 0.105; g.strokeStyle = o.wire[0]; g.stroke()
  path(); g.lineWidth = r * 0.06; g.strokeStyle = o.wire[1]; g.stroke()
  g.save(); g.translate(-r * 0.012, -r * 0.014); path(); g.lineWidth = r * 0.02; g.strokeStyle = o.wire[2]; g.stroke(); g.restore()
}

function eyes (g, o, r) {
  const k = o.eyes; if (k <= 0) return
  const blink = Math.sin(o.t * 0.9 + 1) > 0.985 || Math.sin(o.t * 2.3) > 0.996 ? 0.12 : 1; const jit = Math.floor(o.t * 8)
  g.lineWidth = r * 0.05; g.strokeStyle = '#fff'; g.lineCap = 'round'
  for (const s of [-1, 1]) {
    const x = s * r * 0.3 + o.look[0] * r * 0.06; const y = -r * 0.02 + o.look[1] * r * 0.05; const w = r * 0.21; const h = r * 0.27 * k * blink
    g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2; const j = 1 + (rand(i % 14 + jit * 17 + s) - 0.5) * 0.09; g.lineTo(x + Math.cos(a) * w * j, y + Math.sin(a) * h * j) }
    g.closePath(); g.fillStyle = 'rgba(40,0,4,.55)'; g.fill(); g.stroke()
    if (blink === 1 && k > 0.5) { g.beginPath(); g.arc(x + o.look[0] * w * 0.42, y + o.look[1] * h * 0.42, r * 0.085, 0, 7); g.fillStyle = '#fff'; g.fill() }
  }
}

/* x, y = middle of the ball, r = its radius */
export function draw (g, opt) {
  const o = { wing: 0, flap: 0, legs: 0, eyes: 0, look: [0, 0], t: 0, tilt: 0, alpha: 1, span: 2.6, fly: false, bow: true, thread: null, wire: ['#3a2107', '#d79a35', '#fff0c0'], ...opt }
  if (!body.ok) return
  const r = o.r
  if (o.thread) silk(g, o.thread[0], o.thread[1], o.x + r * 0.06, o.y - r * 1.55, o.t, o.thread[2], o.silk)
  g.save(); g.translate(o.x, o.y); g.rotate(o.tilt); g.globalAlpha = o.alpha
  if (o.wing > 0.01 && feathers.ok) { wing(g, 1, o, r); wing(g, -1, o, r); g.globalAlpha = o.alpha }
  if (o.legs > 0) for (const i of [3, 2, 1, 0]) { leg(g, -1, i, o, r); leg(g, 1, i, o, r) }
  const w = r / B.r; const h = w * B.h / B.w; g.drawImage(body, -B.cx * w, -B.cy * h, w, h)
  eyes(g, o, r); g.restore()
}
/* one thread of silk, never quite still */
export function silk (g, x0, y0, x1, y1, t, slack = 0, col = 'rgba(255,255,255,.85)', w = 1.3) {
  const d = Math.hypot(x1 - x0, y1 - y0); const mx = (x0 + x1) / 2 + Math.sin(t * 1.3) * (1.5 + slack * d * 0.02); const my = (y0 + y1) / 2 + slack * d * 0.35
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.lineWidth = w; g.strokeStyle = col; g.stroke()
}
