import { $, view, layer, seg, hump, io, out, into, back, lerp, clamp, track, words, rise, rand, TAU } from '../lib.js'
import * as Norm from '../norm.js'
import { sfx } from '../audio.js'
import * as Itsy from '../itsy.js'
import { strip, thread } from '../rope.js'
import { tunnel } from '../tunnel.js'
import { dive } from './drop.js'

const P = Norm.POSES
const spin = Norm.pose({ ...P.fall, rot: -30, aF: [-96, -132], aN: [128, 98], lF: [-50, 34, -20], lN: [30, -44, 24], mouth: 'oh' })
const land = Norm.pose({ ...P.fall, rot: 10, aF: [-118, -74], aN: [100, 150], lF: [-22, 40, -10], lN: [56, -8, 10], mouth: 'grin' })

function build (pin) {
  const safe = $('.safe', pin); const T = tunnel(pin, safe); const L = layer(pin, 'cast', 2, safe); const ow = $('.ow', pin); const lines = [$('.big.a', pin), $('.big.b', pin)]; const ws = lines.map(words); thread.load()
  const flakes = Array.from({ length: 70 }, (_, i) => ({ a: rand(i) * TAU, s: 0.4 + rand(i + 90) * 0.9, o: rand(i + 40), z: 0.5 + rand(i + 7) }))
  const size = () => T.size && T.size()
  let was = 0
  function update (u, t) {
    if (was < 0.9 && u >= 0.9 && u < 1.4) sfx('bite'); was = u
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear(); const open = seg(u, 1.32, 1.95)
    if (open > 0) T.draw({ x: 0.5, y: lerp(0.42, 0.5, open), t: t * 0.12 + u * 0.55, swirl: io(seg(u, 1.4, 3.3)) * 1.25, red: into(seg(u, 3.35, 3.95)) }); else T.hide && T.hide()
    // Norm: huge when it hurts, then falling away down the tunnel
    const far = io(seg(u, 1.62, 2.42)); const h0 = tall ? Math.min(H * 0.62, W * 1.28) : H * 0.98; const h1 = tall ? W * 0.74 : H * 0.6
    const shake = Math.exp(-Math.max(0, u - 0.86) * 9) * (u > 0.86 ? 1 : 0)
    const h = lerp(h0, h1, far) * (1 + 0.1 * shake); const nx = lerp(tall ? W * 0.52 : W * 0.755, W * 0.5, far) + Math.sin(t * 60) * shake * 14 + Math.sin(t * 1.1) * W * 0.012 * far; const ny = lerp(tall ? H * 0.71 : H * 0.6, H * (tall ? 0.45 : 0.5), far) + Math.cos(t * 0.9) * H * 0.014 * far
    const pose = track([[0.6, P.swat], [0.84, P.swat], [0.95, P.bitten], [1.7, P.bitten], [2.05, P.fall], [2.75, spin], [3.5, land]], u, Norm.mix)
    const w1 = Math.sin(t * 5.2) * 7 * seg(u, 1.8, 2.2); const w2 = Math.cos(t * 4.3) * 7 * seg(u, 1.8, 2.2)
    const suit = Math.pow(seg(u, 1.3, 3.05), 1.15); const roll = Math.sin(t * 0.8) * 0.12 * far + lerp(0, -0.35, far)
    // Itsy knits: round and round him, with the thread behind her
    const run = seg(u, 1.72, 3.2); const orbit = q => { const a = q * TAU * 3.4 + t * 0.9 + 2.4; const R = h * (0.34 + 0.05 * Math.sin(a * 1.3)); const y = ny + h * lerp(-0.16, 0.44, q); return [nx + Math.cos(a) * R * 1.12, y + Math.sin(a) * R * 0.3, Math.sin(a)] }
    const gone = into(seg(u, 3.2, 3.6)); const trail = []; if (run > 0 && run < 1) for (let i = 0; i <= 90; i++) { const q = run - (90 - i) * 0.0052; if (q > -0.02) trail.push(orbit(q)) }
    const part = front => { let cur = []; const flush = () => { if (cur.length > 1) strip(g, thread, cur, h * 0.024, 0, 1); cur = [] }; for (const p of trail) { if ((p[2] > 0) === front) cur.push([p[0], p[1]]); else { cur.push([p[0], p[1]]); flush() } } flush() }
    for (const f of flakes) { if (open <= 0) break; const q = (f.o + t * 0.16 * f.s + u * 0.5) % 1; const r = Math.pow(q, 2.4) * Math.hypot(W, H) * 0.62; const a = f.a + seg(u, 1.4, 3.3) * (1.4 - q); const s = (0.6 + q * 5.4) * f.z; g.globalAlpha = Math.min(1, q * 3) * open * 0.9; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, s * (1 + q * 2.6), s * 0.8, a, 0, TAU); g.fill() } g.globalAlpha = 1
    // the red: a wall of wound thread that whips apart
    const wall = front => {
      if (open >= 1) return
      const n = 12; for (let i = 0; i < n; i++) {
        if ((i % 2 === 0) !== front) continue
        const k = io(clamp(open * 1.7 - rand(i + 3) * 0.7)); const y0 = (i + 0.5) / n * H; const side = y0 < H / 2 ? -1 : 1; const w = H / n * 1.34 * lerp(1, 0.3, k); const pts = []
        for (let j = 0; j <= 46; j++) { const q = j / 46; pts.push([lerp(-W * 0.06, W * 1.06, q) + k * Math.sin(q * 5 + i) * W * 0.1, y0 + side * k * H * (0.75 + rand(i) * 0.5) + Math.sin(q * (4 + i % 3 * 2) + i * 2 + t * 1.2) * (H * 0.006 + k * H * 0.22 * (1 - k * 0.3)) + Math.sin(q * 9 + t * 40 + i) * shake * 5]) }
        strip(g, thread, pts, w, i * 233 + t * 26 * (i % 2 ? 1 : -1))
      }
    }
    wall(false); wall(true)
    if (open <= 0) { const v = g.createRadialGradient(nx, ny - h * 0.3, h * 0.1, nx, ny - h * 0.3, Math.hypot(W, H) * 0.75); v.addColorStop(0, 'rgba(120,0,10,.35)'); v.addColorStop(1, 'rgba(60,0,6,.62)'); g.fillStyle = v; g.fillRect(0, 0, W, H) } else if (open < 1) { g.fillStyle = `rgba(80,0,8,${0.42 * (1 - open)})`; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over' }
    part(false)
    const Q = { ...pose, aF: [pose.aF[0] + w1, pose.aF[1] + w2 * 1.6], aN: [pose.aN[0] + w2, pose.aN[1] - w1 * 1.6], lF: [pose.lF[0] + w2, pose.lF[1] - w1, pose.lF[2]], lN: [pose.lN[0] - w1, pose.lN[1] + w2, pose.lN[2]] }
    Norm.draw(g, Q, { x: nx, y: ny, h, stand: false, time: t, suit, rot: roll, bite: [-5, -31], weight: lerp(0.72, 0.95, far), line: '#fff', tone: open > 0 ? `rgba(18,46,60,${0.55 * open})` : null, skin: open > 0 ? `rgba(18,46,60,${0.62 * open})` : null, skinOn: '#fdeee0', feat: '#3a141a' })
    part(true)
    // where she is
    const r = Math.min(W, H) * (tall ? 0.056 : 0.044)
    if (u < 1.75) { // on his shoulder, then away with the end of the thread
      const s = Norm.at(pose, 'head', { x: nx, y: ny, h, stand: false }); const k = io(seg(u, 1.45, 1.75)); const o = orbit(0); const x = lerp(s[0] - h * 0.122, o[0], k); const y = lerp(s[1] + h * 0.082, o[1], k) - Math.sin(k * Math.PI) * h * 0.1
      if (u > 0.78) Itsy.draw(g, { x, y, r: r * lerp(0.95, 1, k), t, legs: 1, eyes: 1, look: [0.8, lerp(-0.4, 0.4, k)], wing: lerp(0.9, 1, k), flap: Math.sin(t * 16) * lerp(0.26, 0.6, k), span: lerp(1.2, 1.35, k), fly: true, tilt: lerp(0.62, Math.sin(t * 2) * 0.2, k) }) // her wings stay off his face: the yell is the joke
    } else if (gone < 1) { const o = run < 1 ? orbit(run) : orbit(1); Itsy.draw(g, { x: o[0] + gone * W * 0.5, y: o[1] - gone * H * 0.7, r: r * (0.88 + 0.2 * o[2]) * (1 - gone * 0.4), t, legs: 1, eyes: 1, look: [0, 0.4], wing: 1, flap: Math.sin(t * 14) * 0.6, span: 1.35, fly: true, tilt: Math.sin(t * 2) * 0.2 }) }
    // words
    const s1 = seg(u, 0.84, 0.98); const oo = 1 - seg(u, 1.4, 1.62); ow.style.opacity = s1 > 0 ? oo : 0; ow.style.visibility = s1 > 0 && oo > 0 ? 'inherit' : 'hidden'; ow.style.transform = `translate(${Math.sin(t * 70) * shake * 12}px,${Math.cos(t * 63) * shake * 10}px) rotate(${lerp(-14, -5, back(s1))}deg) scale(${lerp(2.6, 1, back(s1, 1.2)) * (1 + (1 - oo) * 0.4)})`
    ;[[1.78, 2.32], [2.55, 3.25]].forEach(([a, z], i) => { lines[i].style.visibility = u > a - 0.05 && u < z + 0.2 ? 'inherit' : 'hidden'; lines[i].style.opacity = 1 - seg(u, z, z + 0.16); rise(ws[i], seg(u, a, a + 0.36)) })
  }
  return { size, update }
}
/* she dives at you: the red of her glass becomes the whole screen */
const reveal = (s, r) => {
  const k = seg(r, 0.42, 0.8); s.pin.style.opacity = r >= 0.86 ? '' : seg(r, 0.5, 0.78)
  s.pin.style.clipPath = r >= 0.86 ? 'none' : `circle(${(dive.r * lerp(0.6, 1, k)).toFixed(1)}px at ${(dive.x * 100).toFixed(2)}% ${(dive.y * 100).toFixed(2)}%)`
}
export default { id: 'bite', hold: 2, leaves: [1.15, 2.95, 3.6], name: 'the bite', color: '#ff4b3a', bar: '#951216', span: 3.7, stop: 1.1, reveal, build }
