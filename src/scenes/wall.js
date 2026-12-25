/* Back to Norm. The whole night in marker pen on a real wall, and once more round a mug. */
import { $, view, layer, cover, place, seg, io, out, back, lerp, clamp, mouse, words, rise, img, calm, TAU } from '../lib.js'
import { goto } from '../engine.js'
import * as Norm from '../norm.js'
import { scatter, wall, doodle, LINK, cook } from '../doodles.js'
import { makeMug } from '../mug.js'
import { sfx } from '../audio.js'
import { hole } from './take.js'

const P = Norm.POSES; const INK = '#17110e'
/* flat on his back, hands behind his head, thinking about it */
export const LIE = Norm.pose({ view: 'front', armOver: 0, aF: [-126, 104], aN: [126, -104], hF: 'relax', hN: 'relax', headA: 3, lookY: -0.9, mouth: 'smile', brow: 0.45, lF: [-5, -3, 0], lN: [7, 3, 0] })
const AIR = h => [{ r: h * 0.125, y: -0.43 }, { w: 0.6, h: 0.2, y: -0.47 }, { w: 0.42, h: 0.5, y: -0.32 }]
/* where he lies and what the drawings must stay clear of, for any size of wall */
export function plan (W, H, { x, y, h, solid = [], top = 0, fill = 0.52, pad = 8 }) {
  const body = AIR(h).map(b => b.r ? { x, y: y + b.y * h, r: b.r } : { x: x - b.w * h / 2, y: y + b.y * h, w: b.w * h, h: b.h * h })
  return { him: { x, y, h }, list: scatter(W, H, { head: [x, y - h * 0.4], solid: [...body, ...solid], top, fill, pad }) }
}
export function himself (g, him, t, o = {}) {
  const nod = Math.sin(t * 0.9) * 1.6; const blink = Math.sin(t * 0.83 + 1) > 0.975
  Norm.draw(g, { ...LIE, headA: LIE.headA + nod, lookX: Math.sin(t * 0.37) * 1.3, eyes: blink ? 'shut' : 'open' }, { x: him.x, y: him.y, h: him.h, stand: false, time: t, line: INK, tone: 'rgba(255,255,255,.72)', skin: '#fff', hair: 'rgba(255,255,255,.72)', weight: 0.8, amp: 0.26, ...o })
}
/* what goes round the mug: him before on one side, him during on the other */
function print () {
  const W = 2048; const H = 512; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H)
  g.strokeStyle = '#ebe4da'; g.lineWidth = 2; for (let i = 0; i < W; i += 42.667) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke() } for (let i = 21; i < H; i += 42.667) { g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke() }
  const torn = (x0, x1, y, col, s) => { g.fillStyle = col; g.beginPath(); g.moveTo(x0, H); for (let i = 0; i <= 26; i++) { const k = i / 26; g.lineTo(lerp(x0, x1, k), y + (i % 2 ? 1 : -1) * (9 + 12 * Math.abs(Math.sin(i * 7.3 + s)))) } g.lineTo(x1, H); g.fill() }
  torn(0, W, 372, INK, 1); torn(1080, 2010, 290, INK, 4); torn(1080, 2010, 420, '#ffc93c', 6); torn(60, 1000, 392, '#cf1720', 9)
  const panel = (x, y, w, h, f, bg = '#fff', bar = INK) => { g.save(); g.translate(x, y); g.fillStyle = INK; g.fillRect(6, 7, w, h); g.fillStyle = bg; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(0, 0, w, h); g.fillStyle = bar; g.fillRect(0, 0, w, 24); g.strokeRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w - 14 - i * 15, 12, 4, 0, TAU); g.fill() } g.beginPath(); g.rect(3, 26, w - 6, h - 29); g.clip(); f(w, h); g.restore() }
  panel(120, 62, 190, 176, (w, h) => doodle(g, 'spider', w / 2, h / 2 + 12, 66, { paper: '#fff' })); panel(730, 54, 190, 170, (w, h) => doodle(g, 'dog', w / 2, h / 2 + 14, 62, { paper: '#ffd65c' }), '#ffd65c', '#cf1720')
  panel(1130, 52, 190, 170, (w, h) => doodle(g, 'city', w / 2, h / 2 + 12, 66, { paper: '#fff' })); panel(1756, 58, 196, 176, (w, h) => doodle(g, 'snowman', w / 2, h / 2 + 12, 64, { paper: '#bfe0f6' }), '#bfe0f6', '#cf1720')
  const word = (s, x, y, px, col, line, r = -0.05) => { g.save(); g.translate(x, y); g.rotate(r); g.font = `400 ${px}px "Lilita One"`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = px * 0.26; g.strokeStyle = line; g.strokeText(s, 0, 0); g.fillStyle = col; g.fillText(s, 0, 0); g.restore() }
  word('back to', 240, 360, 74, '#fff', INK); word('Norm', 792, 360, 100, '#ffc93c', INK, 0.05); word('bitten', 1236, 372, 92, '#fff', '#cf1720'); word('25.12', 1838, 372, 82, '#fff', '#cf1720', 0.05)
  for (const [x, y, n] of [[352, 118, 'x'], [398, 118, 'x'], [640, 96, 'flake'], [676, 176, 'spark'], [360, 196, 'redstar'], [1376, 112, 'redstar'], [1700, 92, 'x'], [1704, 142, 'x'], [1382, 200, 'spark'], [1018, 100, 'heart'], [1018, 230, 'star'], [2006, 110, 'flake'], [40, 150, 'holly'], [40, 280, 'cane'], [1024, 340, 'gift'], [2010, 260, 'bell']]) doodle(g, n, x, y, n === 'x' ? 15 : 28, { paper: '#fff', w: 4.4 })
  const o = { stand: false, line: INK, skin: '#fff', tone: '#fff', hair: '#fff', weight: 1.1, h: 640, furLine: '#b9a58d' }
  himself(g, { x: 512, y: 512, h: 880 }, 1, { ...o, h: 880, weight: 0.85 })
  Norm.draw(g, { ...P.cross, mouth: 'smirk', eyes: 'open' }, { ...o, x: 1536, y: 590, h: 940, weight: 0.85, suit: 1, red: '#d3141f' })
  return c
}

function build (pin, scene) {
  const photo = $('.photo', pin); const safe = $('.safe', pin); const h2 = $('.big', pin); const w = words(h2); const line = $('.line', pin); const S = layer(pin, 'scrub', 1.5, safe); const L = layer(pin, 'cast', 2, safe); const mugEl = $('.mug', pin); const cv = $('canvas', mugEl); const tip = $('.tip', pin); const hits = $('.hits', pin); const pic = $('img', photo); const stone = img('wall.webp'); stone.load()
  let mug = null; let box; let P0; let pat = null; let turn = 0; let v = 0; let held = null; let touched = -9
  const size = () => {
    const W = view.w; const H = view.h; const tall = view.tall; box = cover(2000, 1333, 0.42, 0.45); place(photo, box)
    const mw = tall ? W * 0.63 : Math.min(H * 0.8, W * 0.44); mugEl.style.width = mw + 'px'; mugEl.style.height = mw * 452 / 800 + 'px'
    const him = tall ? { x: W * 0.45, y: H * 0.905, h: W * 1.62 } : { x: W * 0.495, y: H * 0.985, h: H * 1.16 }; const R = e => { const b = { x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight }; return { x: b.x - 6, y: b.y - 6, w: b.w + 12, h: b.h + 12 } }
    P0 = plan(W, H, { ...him, solid: [R(h2), R(line), R(tip), { ...R(mugEl), x: R(mugEl).x + mw * 0.12, w: mw * 0.8 }, ...(tall ? [{ x: 0, y: H * 0.74, w: W, h: H }] : [])], top: tall ? 66 : 58, fill: tall ? 0.56 : 0.5, pad: tall ? 4 : 8 })
    hits.textContent = ''; const seen = {}
    P0.list.forEach(p => { const k = LINK[p.name]; if (!k || seen[p.name]) return; seen[p.name] = 1; const b = document.createElement('button'); b.setAttribute('aria-label', 'Back to ' + k[1]); const r = Math.max(24, p.r); b.style.cssText = `left:${p.x - r}px;top:${p.y - r}px;width:${r * 2}px;height:${r * 2}px`; const on = h => () => { p.hot = h }; b.onpointerenter = b.onfocus = on(true); b.onpointerleave = b.onblur = on(false); b.onclick = () => { sfx('paper'); goto(k[0]) }; p.say = k[1]; hits.append(b) })
    cook(P0.list, L.k, { w: tall ? 3.1 : 2.9 }); mugSize()
  }
  const mugSize = () => { if (mug) { const mw = parseFloat(mugEl.style.width); mug.size(Math.round(mw * view.dpr), Math.round(mw * 452 / 800 * view.dpr)) } }
  const wake = () => { if (mug || !document.fonts.check('40px "Lilita One"')) return; mug = makeMug(cv); if (!mug) { mugEl.hidden = true; return } mug.art(print()); mugSize() }
  setTimeout(() => (window.requestIdleCallback || setTimeout)(wake), 500)
  mugEl.addEventListener('pointerdown', e => { held = [e.clientX, turn]; v = 0; mugEl.setPointerCapture(e.pointerId); touched = 1e9 })
  mugEl.addEventListener('pointermove', e => { if (!held) return; const n = held[1] + (e.clientX - held[0]) / mugEl.offsetWidth * 4.4; v = (n - turn) * 26; turn = n })
  const drop = () => { if (held) { held = null; touched = performance.now() / 1000 } }; mugEl.addEventListener('pointerup', drop); mugEl.addEventListener('pointercancel', drop)
  mugEl.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); v += d * 3; touched = performance.now() / 1000 } })
  function update (u, t, dt, r) {
    const W = view.w; const H = view.h; const tall = view.tall; const mx = mouse.sx - 0.5
    const x = seg(u, scene.len, scene.len + 1); if (x > 0) { const q = hole(seg(x, 0.04, 0.9)); const s = Math.max(q.w / W, q.h / H) * 1.004; const rim = q.w / 2 / W / s; const fx = Math.min(1 - rim, Math.max(rim, lerp(0.5, tall ? 0.45 : 0.495, x))); pin.style.transform = `translate3d(${(q.x + q.w / 2 - W * fx * s).toFixed(1)}px,${(q.y + q.h / 2 - H * 0.5 * s).toFixed(1)}px,0) scale(${s.toFixed(4)})` } else pin.style.transform = ''
    // he scribbles the wall over the sky
    photo.style.visibility = r >= 1 ? '' : 'hidden'
    if (r < 1) {
      const g = S.clear(); S.c.style.visibility = ''; if (!pat && stone.ok) pat = g.createPattern(stone, 'repeat'); const n = tall ? 9 : 6; const d = (H * 1.3) / n; const pts = [[-W * 0.1, -d * 0.2]]; for (let i = 0; i <= n; i++) pts.push([i % 2 ? -W * 0.12 : W * 1.12, i * d - d * 0.1]); let len = 0; const ls = pts.slice(1).map((p, i) => { const q = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); len += q; return q }); let go = len * io(clamp(r / 0.96)) * 0.5 + len * clamp(r / 0.96) * 0.5
      if (pat) { pat.setTransform(new DOMMatrix([box.s, 0, 0, box.s, box.x, box.y])); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); for (let i = 0; i < ls.length && go > 0; i++) { const k = Math.min(1, go / ls[i]); const a = pts[i]; const b = pts[i + 1]; g.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); go -= ls[i] } g.strokeStyle = INK; g.lineWidth = d * 1.42 + 7; if (r > 0.01) g.stroke(); g.strokeStyle = pat; g.lineWidth = d * 1.42; if (r > 0.01) g.stroke() }
    } else S.c.style.visibility = 'hidden'
    // him, then everything that happened to him, from the head outwards
    const g = L.clear(); const him = P0.him; const rise0 = 1 - out(seg(u, 0.6, 1.02)); g.save(); g.translate(0, rise0 * H * 0.7); himself(g, him, t); g.restore()
    wall(g, P0.list, t, seg(u, 0.84, 1.66), { w: tall ? 3.1 : 2.9 })
    const hot = P0.list.find(p => p.hot && p.say); if (hot && u > 1.4) { g.save(); const f = (tall ? 19 : 23) * view.k; g.font = `400 ${f}px "Gochi Hand"`; const tw = g.measureText(hot.say).width / 2 + f * 0.55; g.translate(clamp(hot.x, tw + 6, W - tw - 6), Math.min(H - 20, hot.y + hot.r + 12)); g.rotate(-0.03); g.fillStyle = INK; g.fillRect(-tw, -f * 0.68, tw * 2, f * 1.32); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(hot.say, 0, 1); g.restore() }
    hits.style.visibility = u > 1.4 ? 'inherit' : 'hidden'
    rise(w, seg(u, 0.78, 1.2)); line.style.opacity = seg(u, 1.2, 1.42)
    // the mug turns half way and back, or follows a finger
    if (u > 0.4) wake()
    const m = seg(u, 1.02, 1.42); if (mug && m > 0) {
      const now = performance.now() / 1000; const ph = (t * 0.085) % 1; const idle = calm ? 0 : io(clamp(ph < 0.5 ? (ph - 0.18) / 0.2 : (0.88 - ph) / 0.2)); if (!held) { const aim = now - touched > 4 ? idle * Math.PI : clamp(Math.round(turn / Math.PI)) * Math.PI; if (now - touched > 4) { turn += (aim - turn) * (1 - Math.exp(-dt * 1.4)); v = 0 } else { v += (aim - turn) * dt * 9; v *= Math.exp(-dt * 3); turn += v * dt } }
      mug.draw(clamp(turn, -0.12, Math.PI + 0.12))
    }
    const pop = back(m, 1.2); mugEl.style.visibility = m > 0 ? 'inherit' : 'hidden'; mugEl.style.transform = `translate3d(${-mx * 16}px,${(1 - pop) * H * 0.6}px,0) rotate(${(1 - pop) * 14 - 3}deg)`; tip.style.opacity = seg(u, 1.44, 1.62)
    void pic
  }
  return { size, update }
}
export default { id: 'wall', hold: 4, name: 'back to Norm', color: '#f4f1ea', bar: '#e2ded6', span: 2.5, stop: 1.75, build }
