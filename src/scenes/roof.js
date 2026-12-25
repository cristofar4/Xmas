import { $, $$, view, layer, seg, io, out, into, back, lerp, clamp, mouse, words, rise, img, rand, track, TAU, calm } from '../lib.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'
import { line as ropeLine, strip, jute } from '../rope.js'
import { sfx } from '../audio.js'

const P = Norm.POSES
/* the dark windows, measured on the photograph: left, top, right, bottom, how much the wall leans */
const Q = (x0, y0, x1, y1, s, arch) => ({ x0: x0 * 0.78125, y0: 312.5 + y0 * 0.78125, x1: x1 * 0.78125, y1: 312.5 + y1 * 0.78125, s, arch })
const WIN = [Q(552, 320, 600, 512, -0.34, 1), Q(660, 268, 708, 465, -0.36, 1), Q(775, 215, 822, 412, -0.38, 1), Q(545, 638, 592, 830, -0.28), Q(650, 595, 698, 785, -0.29), Q(765, 550, 815, 745, -0.3), Q(537, 965, 583, 1170, -0.2, 1), Q(645, 935, 692, 1150, -0.21, 1), Q(760, 885, 808, 1115, -0.22, 1), Q(1130, 175, 1195, 360, 0.3, 1), Q(1130, 512, 1198, 700, 0.2), Q(1125, 870, 1198, 1080, 0.12, 1)]
export const moon = { x: 0.6, y: 0.25, r: 0.15 }
const rope = { on: 0 }

function build (pin, scene) {
  const safe = $('.safe', pin); const L = layer(pin, 'cast', 2, safe); const pics = { wall: img('brick.webp'), sky: img('skyline.webp'), moon: img('moon.webp'), ledge: img('ledge.webp'), rooms: img('rooms.webp') }; Object.values(pics).forEach(i => i.load()); jute.load()
  const gifts = [1, 2, 3, 4, 5].map(i => { const g = img(`gift${i}.webp`); g.load(); return g })
  const box = $('.wins', pin); const head = $('.big', pin); const wh = words(head); const hint = $('.hint', pin); const count = $('.count', pin); const done = $('.done', pin); const again = $('.again', pin)
  const lit = WIN.map(() => 0); const shots = []; let hits = 0; let auto = false; let won = 0; let b = { x: 0, y: 0, s: 1 }; let now = 0
  const btn = WIN.map((w, i) => { const e = document.createElement('button'); e.className = 'win'; e.setAttribute('aria-label', `Dark window ${i + 1}`); e.addEventListener('click', () => fire(i)); box.append(e); return e })
  const fire = i => { if (lit[i] || shots.some(s => s.i === i)) return; shots.push({ i, t: now + Math.max(0, ...shots.map(s => s.t + 0.22 - now)), g: gifts[(i * 3 + hits) % 5] }); sfx('throw') }
  again.addEventListener('click', () => { lit.fill(0); hits = 0; won = 0; done.classList.remove('on'); btn.forEach((e, i) => { e.disabled = false; e.setAttribute('aria-label', `Dark window ${i + 1}`) }); say() })
  const say = () => { count.textContent = `${hits} / 12` }
  const size = () => {
    const W = view.w; const H = view.h; const tall = view.tall
    if (tall) { const s = W / 905; b = { s, x: -388 * s, y: H * 0.105 - 163 * s } } else { const s = Math.max(H / 1180, W * 0.62 / 1290); b = { s, x: Math.min(0, W * 0.6 - 1330 * s), y: H * 0.1 - 163 * s } }
    if (tall) Object.assign(moon, { x: 0.8, y: 0.135, r: 0.155 * W / H * 1.35 }); else Object.assign(moon, { x: 0.635, y: 0.27, r: 0.155 })
    WIN.forEach((w, i) => { const x = b.x + w.x0 * b.s; const y = b.y + w.y0 * b.s; const ww = (w.x1 - w.x0) * b.s; const hh = (w.y1 - w.y0) * b.s; const mw = Math.max(40, ww + 10); const e = btn[i].style; e.left = x + ww / 2 - mw / 2 + 'px'; e.top = y - 5 + 'px'; e.width = mw + 'px'; e.height = Math.max(44, hh + 10) + 'px' })
  }
  const shape = (g, w, grow = 0) => { const d = (w.x1 - w.x0) * w.s / 2; const a = w.arch ? (w.x1 - w.x0) * 0.42 : 0; const m = (w.x0 + w.x1) / 2; const { x0, x1, y0, y1 } = { x0: w.x0 - grow, x1: w.x1 + grow, y0: w.y0 - grow, y1: w.y1 + grow }; g.beginPath(); g.moveTo(x0, y1 - d); g.lineTo(x0, y0 - d + a); if (a) g.bezierCurveTo(x0, y0 - d - a * 0.15, x1, y0 + d - a * 0.15, x1, y0 + d + a); else g.lineTo(x1, y0 + d); g.lineTo(x1, y1 + d); g.closePath() }
  const flakes = Array.from({ length: 90 }, (_, i) => ({ x: rand(i), y: rand(i + 50), s: 0.5 + rand(i + 9) * 1.9, v: 0.05 + rand(i + 21) * 0.09, w: rand(i + 77) * 6 }))
  let sparks = []
  function update (u, t, dt) {
    now = t; const W = view.w; const H = view.h; const tall = view.tall; const mx = mouse.sx - 0.5; const g = L.clear(); const inn = seg(u, 0.3, 1.2)
    // sky
    const k = g.createLinearGradient(0, 0, W * 0.5, H); k.addColorStop(0, '#0a0f2c'); k.addColorStop(0.55, '#0c1236'); k.addColorStop(1, '#160a24'); g.fillStyle = k; g.fillRect(0, 0, W, H)
    const mo = { x: moon.x * W - mx * 8, y: moon.y * H, r: moon.r * H }
    const gl = g.createRadialGradient(mo.x, mo.y, mo.r * 0.7, mo.x, mo.y, mo.r * 4.2); gl.addColorStop(0, `rgba(226,30,48,${0.62 + won * 0.2})`); gl.addColorStop(0.35, 'rgba(150,14,44,.36)'); gl.addColorStop(1, 'rgba(60,8,40,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H)
    if (pics.moon.ok) g.drawImage(pics.moon, mo.x - mo.r, mo.y - mo.r, mo.r * 2, mo.r * 2)
    const sw = tall ? W * 1.5 : W * 0.72; const sh = sw * 0.412; if (pics.sky.ok) { g.globalAlpha = 0.9; g.drawImage(pics.sky, (tall ? W * -0.1 : W * 0.44) - mx * 14, (tall ? H * 0.7 : H * 0.72) - sh * 0.62 + (1 - out(inn)) * H * 0.08, sw, sh); g.globalAlpha = 1 }
    // the building
    const bx = b.x - mx * 20; const by = b.y + (1 - out(inn)) * H * 0.12
    g.save(); g.translate(bx, by); g.scale(b.s, b.s); if (pics.wall.ok) g.drawImage(pics.wall, 0, 0)
    WIN.forEach((w, i) => {
      if (lit[i]) {
        const a = Math.min(1, (t - lit[i]) * 2.6); const fl = a < 1 ? (Math.sin(t * 60) > -0.2 ? a : a * 0.3) : 0.94 + Math.sin(t * 3 + i) * 0.03; const cx = (w.x0 + w.x1) / 2; const cy = (w.y0 + w.y1) / 2; const ww = w.x1 - w.x0; const hh = w.y1 - w.y0
        g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(cx, cy, 6, cx, cy, hh * 1.05); q.addColorStop(0, `rgba(255,176,80,${0.55 * fl})`); q.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = q; g.fillRect(cx - hh * 1.2, cy - hh * 1.2, hh * 2.4, hh * 2.4); g.globalCompositeOperation = 'source-over'
        g.save(); shape(g, w); g.clip(); g.globalAlpha = fl; g.transform(1, w.s, 0, 1, 0, -cx * w.s); if (pics.rooms.ok) g.drawImage(pics.rooms, i * 104 + 1, 0, 102, 220, w.x0 - 1, w.y0 - ww * 0.2, ww + 2, hh + ww * 0.4); g.fillStyle = 'rgba(60,14,6,.8)'; g.fillRect(w.x0, cy - 2, ww, 4); g.restore(); g.globalAlpha = 1
      }
      const hot = !lit[i] && seg(u, 0.95 + i * 0.03, 1.2 + i * 0.03); if (hot) { const j = Math.floor(t * 8 + i) % 4; const pulse = 0.55 + 0.45 * Math.sin(t * 2.6 - i * 0.5); g.save(); g.translate(Math.sin(j * 9.1 + i) * 0.8, Math.cos(j * 5.3 + i) * 0.8); shape(g, w, 4); g.lineWidth = (btn[i].matches(':hover,:focus-visible') ? 5 : 2.6) / Math.max(0.6, b.s * 1.4); g.strokeStyle = `rgba(255,255,255,${hot * (0.35 + 0.6 * pulse)})`; g.lineJoin = 'round'; g.stroke(); g.restore() }
    })
    g.restore()
    { const f = g.createLinearGradient(0, H * 0.6, 0, H * (tall ? 0.8 : 1)); f.addColorStop(0, 'rgba(12,8,34,0)'); f.addColorStop(1, tall ? 'rgba(12,8,34,1)' : 'rgba(12,8,34,.7)'); g.fillStyle = f; g.fillRect(0, H * 0.6, W, H * 0.4) }
    // snow behind him
    const fall = (from, to, big) => { g.fillStyle = '#ffe9e6'; for (let i = from; i < to; i++) { const f = flakes[i]; const y = ((f.y + t * f.v * big) % 1.05) * H; const x = ((f.x + Math.sin(t * 0.5 + f.w) * 0.02 + t * 0.008 * big + 10) % 1.04 - 0.02) * W; g.globalAlpha = 0.75; g.beginPath(); g.arc(x, y, f.s * big, 0, TAU); g.fill() } g.globalAlpha = 1 }
    fall(0, 62, 1)
    // the ledge and Norm on its corner
    const apex = tall ? [W * 0.66, Math.min(H * 0.79, view.sh * 0.8)] : [W * 0.775, H * 0.835]; const lw = tall ? W * 1.7 : W * 0.78; const lh = lw * 855 / 1400; const ly = (1 - out(seg(u, 0.35, 1))) * H * 0.3
    if (pics.ledge.ok) g.drawImage(pics.ledge, apex[0] - lw * 0.4205 - mx * 34, apex[1] - lh * 0.0085 + ly, lw, lh)
    const h = tall ? Math.min(H * 0.33, W * 0.74) : H * 0.57; const th = shots.reduce((m, s) => Math.max(m, t < s.t ? seg(t, s.t - 0.16, s.t) : 1 - io(seg(t, s.t + 0.16, s.t + 0.5))), 0)
    const tug = seg(u, scene.len, scene.len + 0.95); const nx = apex[0] - mx * 34 + h * 0.04; const ny = apex[1] + ly + h * 0.02
    let pose = Norm.mix(P.crouch, P.throw, th); if (won) pose = Norm.mix(pose, P.kneel, won); let face = -1; let hh = h
    if (tug > 0) { const w1 = Math.sin(t * 7) * 0.5 + 0.5; pose = Norm.mix(P.crouch, Norm.mix(P.pull1, P.pull2, w1), Math.min(1, tug * 5)); face = 1 }
    const o = { x: nx, y: ny, h: hh, face, time: t, suit: 1, red: '#c20f1c', line: '#fff', skin: '#fdeee0', feat: '#3a141a', weight: 0.85 }
    if (tug > 0 && tug < 1) { const a = Norm.at(pose, 'hF', o); const c = Norm.at(pose, 'hN', o); const ex = W * (1 - io(tug)); strip(g, jute, ropeLine(a[0], a[1], Math.max(a[0] + 30, ex + 24), lerp(a[1], H * 0.53, 0.8), 6, t, 3), Math.max(9, h * 0.034), t * -60); strip(g, jute, [[a[0], a[1]], [c[0], c[1]], [c[0] - h * 0.13, c[1] + h * 0.12], [c[0] - h * 0.16, c[1] + h * 0.3]], Math.max(9, h * 0.034), 40) }
    Norm.draw(g, pose, o)
    const hand = Norm.at(P.throw, 'hF', o); const grip = Norm.at(pose, 'hF', o) // he lets go of the present there, but keeps hold of the thread
    if (!th && tug <= 0 && gifts[0].ok) { const a = Norm.at(pose, 'hF', o); const n = gifts[(hits * 2) % 5]; const gw = h * 0.17; const gh = gw * n.height / n.width; g.drawImage(n, a[0] - gw * 0.62, a[1] - gh * 0.72, gw, gh) }
    // presents in the air, each on its own thread
    for (const s of shots) {
      const q = clamp((t - s.t) / 0.72); if (t < s.t) continue; const w = WIN[s.i]; const tx = bx + (w.x0 + w.x1) / 2 * b.s; const ty = by + (w.y0 + w.y1) / 2 * b.s; const e = 1 - Math.pow(1 - q, 1.6)
      const x = lerp(hand[0], tx, e); const y = lerp(hand[1], ty, e) - Math.sin(e * Math.PI) * H * 0.16; const gw = lerp(h * 0.19, (w.x1 - w.x0) * b.s * 1.15, e)
      Itsy.silk(g, grip[0], grip[1], x, y, t, -0.35 * Math.sin(e * Math.PI), `rgba(255,255,255,${0.9 - q * 0.5})`, 1.6)
      g.save(); g.translate(x, y); g.rotate(q * 9); if (s.g.ok) g.drawImage(s.g, -gw / 2, -gw / 2 * s.g.height / s.g.width, gw, gw * s.g.height / s.g.width); g.restore()
      if (q >= 1 && !s.hit) {
        s.hit = 1; lit[s.i] = t; hits++; say(); btn[s.i].disabled = true; btn[s.i].setAttribute('aria-label', `Window ${s.i + 1}: the light is on`); sfx('chime', hits - 1)
        for (let i = 0; i < 14; i++) sparks.push({ x: tx, y: ty, a: rand(i + s.i * 20) * TAU, v: 40 + rand(i + 3) * 130, t, r: 1 + rand(i) * 2.4 })
        if (hits === 12) { done.classList.add('on'); sfx('win') }
      }
    }
    for (let i = shots.length - 1; i >= 0; i--) if (t > shots[i].t + 1) shots.splice(i, 1)
    sparks = sparks.filter(s => t - s.t < 0.9); for (const s of sparks) { const q = (t - s.t) / 0.9; const d = s.v * out(q); g.globalAlpha = 1 - q; g.fillStyle = '#ffd796'; g.beginPath(); g.arc(s.x + Math.cos(s.a) * d, s.y + Math.sin(s.a) * d + q * q * 60, s.r, 0, TAU); g.fill() } g.globalAlpha = 1
    won += ((hits === 12 ? 1 : 0) - won) * Math.min(1, dt * 3); fall(62, 90, 2.1)
    if (u > 1.45 && u < 2.6 && !auto && dt) { auto = true; if (!hits) fire(5) }
    const o1 = seg(u, 0.9, 1.3); rise(wh, o1); head.style.opacity = hits === 12 ? 0 : 1; head.style.visibility = u > 0.85 && hits < 12 ? 'inherit' : 'hidden'; const fo = seg(u, 1.1, 1.35) * (1 - seg(u, scene.len, scene.len + 0.2)); hint.style.opacity = hits === 12 ? 0 : fo; count.style.opacity = hits === 12 ? 0 : fo; box.style.visibility = u > 0.9 && u < scene.len + 0.1 ? 'inherit' : 'hidden'
  }
  say(); return { size, update }
}
/* a red moon rises in the fog, and the night opens out of it */
const reveal = (s, r) => { const R = Math.hypot(Math.max(moon.x, 1 - moon.x) * view.w, Math.max(moon.y, 1 - moon.y) * view.h); const m = moon.r * view.h * 0.985; const k = r < 0.4 ? m * out(seg(r, 0.05, 0.36)) : lerp(m, R, Math.pow(seg(r, 0.4, 1), 2.4)); s.pin.style.clipPath = r >= 1 ? 'none' : `circle(${k.toFixed(1)}px at ${(moon.x * 100).toFixed(2)}% ${(moon.y * 100).toFixed(2)}%)` }
export default { id: 'roof', hold: 3, name: 'the rooftops', color: '#ff9d2e', bar: '#3b102d', span: 2.9, stop: 1.6, reveal, build }
