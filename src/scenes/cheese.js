import { $, view, layer, seg, io, out, back, lerp, clamp, mouse, words, rise, img, rand, TAU, calm } from '../lib.js'
import { state } from '../engine.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'
import { SHOTS, you, develop, save, preload } from '../shots.js'
import { sfx } from '../audio.js'

const P = Norm.POSES
/* little lights in the photograph: x, y, size. They breathe */
const LED = [[0.42, 0.35], [0.415, 0.412], [0.427, 0.466], [0.395, 0.57], [0.383, 0.66], [0.402, 0.706], [0.427, 0.712], [0.364, 0.745], [0.533, 0.66], [0.549, 0.752], [0.605, 0.752], [0.645, 0.728], [0.355, 0.826], [0.375, 0.857], [0.374, 0.88], [0.41, 0.87], [0.4, 0.875], [0.5, 0.916], [0.482, 0.984], [0.531, 0.826]]
const BALL = [[0.06, 0.605, 0.042], [0.117, 0.66, 0.031], [0.014, 0.705, 0.042], [0.222, 0.75, 0.031], [0.276, 0.86, 0.027], [0.232, 0.91, 0.018], [0.288, 0.957, 0.027], [0.308, 0.92, 0.017], [0.208, 0.985, 0.019]]
function build (pin, scene) {
  const inner = $('.in', pin); const photo = img('freeze.webp'); photo.load(); const L = layer(inner, 'cast', 2, $('.safe', inner)); const iris = layer(pin, 'iris', 1); iris.c.style.zIndex = 9
  const head = $('.big', pin); const wh = words(head); const script = $('.script', pin); const sub = $('.sub', pin); const ctl = $('.ctl', pin); const flash = $('.flash', pin); const pola = $('.pola', pin); const can = $('canvas', pola); const file = $('input', pin); const tray = $('.tray', pin)
  let n = 0; let hot = -9; let away = -9; let busy = false; let shown = 0
  async function take (shot, bmp) {
    if (busy) return; busy = true; if (!n) preload(); hot = state.t; sfx('shutter')
    const c = document.createElement('canvas'); const ready = develop(c, shot, state.t, bmp); setTimeout(() => { flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); away = state.t }, 170)
    await Promise.all([ready, new Promise(r => setTimeout(r, 420))]); const g = can.getContext('2d'); can.width = c.width; can.height = c.height; g.drawImage(c, 0, 0); can.setAttribute('aria-label', `Polaroid. ${shot.cap}`)
    pola.style.setProperty('--r', (n % 2 ? -5 : 4.5) + 'deg'); pola.classList.remove('out'); void pola.offsetWidth; pola.classList.add('out'); pin.classList.add('has'); n++; shown++; tray.hidden = false; setTimeout(() => { busy = false }, 500)
  }
  $('.shut', pin).addEventListener('click', () => take(SHOTS[n % SHOTS.length]))
  $('.again', pin).addEventListener('click', () => take(SHOTS[n % SHOTS.length]))
  $('.keep', pin).addEventListener('click', () => save(can, `norm-${n}.jpg`))
  $('.me', pin).addEventListener('click', () => file.click())
  file.addEventListener('change', async () => { const f = file.files[0]; file.value = ''; if (!f) return; try { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }); take(you, b) } catch { sub.textContent = 'That one won’t open. Try a JPG or a PNG.' } })
  let b = { x: 0, y: 0, w: 1, h: 1 }; const map = (x, y) => [b.x + x * b.w, b.y + y * b.h]; scene.lens = [0.5, 0.7]
  const size = () => { const W = view.w; const H = view.h; if (view.tall) { const h = H * 0.83; const w = h * 1.5; b = { w, h, x: W / 2 - 0.497 * w, y: H - h } } else { const w = Math.max(W * 1.12, H * 1.62); const h = w / 1.5; b = { w, h, x: clamp(W * 0.475 - 0.495 * w, W - w, 0), y: clamp(H * 0.205 - 0.295 * h, H - h, 0) } } const l = map(0.496, 0.7); scene.lens = [l[0] / W, l[1] / H] }
  const flake = Array.from({ length: 80 }, (_, i) => [rand(i + 2), rand(i + 52), 0.6 + rand(i + 9) * 2, 0.03 + rand(i + 31) * 0.05, rand(i + 71) * 6])
  function update (u, t, dt, r) {
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear(); const mx = (mouse.sx - 0.5) * -10
    shutter(iris, r, scene.lens); inner.style.visibility = r > 0.47 ? 'visible' : 'hidden'; if (r <= 0.47) return
    g.fillStyle = '#06080b'; g.fillRect(0, 0, W, H); const z = 1 + (1 - out(seg(u, 0.47, 1.25))) * 0.12; const l = map(0.496, 0.7); g.save(); g.translate(l[0], l[1]); g.scale(z, z); g.translate(-l[0] + mx, -l[1])
    if (photo.ok) g.drawImage(photo, b.x, b.y, b.w, b.h)
    if (tall) { const k = g.createLinearGradient(0, b.y - 1, 0, b.y + b.h * 0.2); k.addColorStop(0, '#06080b'); k.addColorStop(1, 'rgba(6,8,11,0)'); g.fillStyle = k; g.fillRect(-20, b.y - 2, W + 40, b.h * 0.2 + 2) }
    g.globalCompositeOperation = 'lighter'
    const glow = (x, y, R, a) => { const k = g.createRadialGradient(x, y, 0, x, y, R); k.addColorStop(0, `rgba(255,190,96,${a})`); k.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = k; g.fillRect(x - R, y - R, R * 2, R * 2) }
    LED.forEach((q, i) => { const p = map(q[0], q[1]); if (p[0] < -20 || p[0] > W + 20) return; glow(p[0], p[1], b.h * 0.024, 0.5 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.9), 2)) })
    BALL.forEach((q, i) => { const p = map(q[0], q[1]); if (p[0] < -60) return; const R = q[2] * b.w; const a = 0.16 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 2.3)); g.fillStyle = `rgba(255,190,110,${a})`; g.beginPath(); g.arc(p[0], p[1], R * 0.92, 0, TAU); g.fill() })
    const hit = t - hot; if (hit >= 0 && hit < 0.5) { const a = 1 - hit / 0.5; const p = map(0.496, 0.7); glow(p[0], p[1], b.h * 0.34 * (0.6 + a * 0.4), a); g.fillStyle = `rgba(255,250,235,${a})`; g.beginPath(); g.arc(p[0], p[1], b.h * 0.035, 0, TAU); g.fill() }
    g.globalCompositeOperation = 'source-over'
    // he waits on the photographer's arm
    const gone = t - away; const vis = gone < 2.4 ? 0 : seg(gone, 2.4, 2.8); const nh = tall ? H * 0.225 : H * 0.36; const seat = map(tall ? 0.515 : 0.775, tall ? 0.2985 : 0.7075); const come = tall ? 1 : 1
    const has = shown > 0 && gone >= 2.4
    if (has && !tall) {
      // now he leans over the top of the picture to see how he came out
      const q = { x: pola.offsetLeft + pola.offsetWidth * 0.62, y: pola.offsetTop }; const p = { ...P.front, headA: 8 + Math.sin(t * 0.9) * 4, lookY: 1, lookX: -0.4, mouth: 'smile', brow: 0.7, aF: [-60, -120], aN: [60, 120], hF: 'relax', hN: 'relax' }
      Norm.draw(g, p, { x: q.x - mx, y: q.y + nh * 1.2 - back(vis, 1.3) * nh * 0.52, h: nh * 1.12, suit: 1, time: t, line: '#fff', furLine: '#cdb9a0', red: '#c4121d', skin: 'rgba(14,18,26,.92)', weight: 0.9 })
    }
    if (vis > 0 && !has) {
      const pop = away < 0 ? back(seg(u, 1.0, 1.3), 1.4) : back(vis, 1.6); const k = t * 1.7; const look = busy || hit < 1.2 ? { mouth: 'grin', brow: 0.8 } : {}
      const p = { ...P.sit, headA: Math.sin(t * 0.8) * 5 - 2, lookX: Math.sin(t * 0.5) * 0.5, lF: [84, 8 + Math.sin(k) * 14, 4], lN: [80, -2 + Math.sin(k + 1.5) * 14, 0], aN: [-24, -4], aF: [34, 74], ...look }
      g.save(); g.globalAlpha = clamp(pop); g.translate(seat[0], seat[1]); g.scale(1, clamp(pop, 0, 1.2)); Norm.draw(g, p, { x: 0, y: nh * 0.036, h: nh, face: -1, stand: false, suit: 1, time: t, line: '#fff', furLine: '#cdb9a0', red: '#c4121d', skin: 'rgba(14,18,26,.92)', weight: 0.9 }); g.restore()
    }
    const hang = tall ? [W * 0.86, H * 0.0] : map(0.2, 0.668); const drop = (tall ? H * 0.3 : H * 0.12) * out(seg(u, 1.05, 1.6)); const sw = Math.sin(t * 1.1) * 0.16; const ir = Math.min(W, H) * (tall ? 0.048 : 0.034); const ip = [hang[0] + Math.sin(sw) * drop, hang[1] + Math.cos(sw) * drop]
    if (drop > 2) { Itsy.silk(g, hang[0], hang[1], ip[0], ip[1] - ir, t, 0, 'rgba(255,255,255,.7)', 1.2); Itsy.draw(g, { x: ip[0], y: ip[1], r: ir, t, legs: 1, eyes: 1, look: [tall ? -0.7 : 0.7, 0.2], wing: 0, tilt: sw }) }
    g.restore(); g.fillStyle = '#eaf3ff'; for (const f of flake) { const y = ((f[1] + t * f[3]) % 1.05) * H; const x = ((f[0] + Math.sin(t * 0.4 + f[4]) * 0.02 + 1) % 1) * W; g.globalAlpha = 0.5; g.beginPath(); g.arc(x, y, f[2], 0, TAU); g.fill() } g.globalAlpha = 1
    script.style.clipPath = `inset(-30% ${(1 - io(seg(u, 0.95, 1.2))) * 101}% -30% -3%)`; rise(wh, seg(u, 1.05, 1.4)); sub.style.opacity = seg(u, 1.25, 1.45); const c = seg(u, 1.2, 1.5); ctl.style.opacity = c; ctl.style.transform = `translate3d(0,${(1 - out(c)) * 30}px,0)`
  }
  return { size, update }
}
/* seven blades: they shut on the red page and open on the snow */
function shutter (L, r, at) {
  const c = L.c; if (r >= 1) { c.style.display = 'none'; return } c.style.display = ''; const g = L.clear(); const W = view.w; const H = view.h; const x = at[0] * W; const y = at[1] * H; const max = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.13
  const k = r < 0.45 ? 1 - io(seg(r, 0, 0.45)) : r < 0.52 ? 0 : io(seg(r, 0.52, 1)); const R = max * k; const n = 7; const spin = r * 1.9; const v = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + spin; return [x + Math.cos(a) * R, y + Math.sin(a) * R] })
  g.beginPath(); g.rect(0, 0, W, H); v.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = '#0a0b0e'; g.fill('evenodd')
  g.save(); g.beginPath(); g.rect(0, 0, W, H); v.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip('evenodd')
  for (let i = 0; i < n; i++) { const p = v[i]; const a = i / n * TAU + spin; const q = a + Math.PI / 2 + Math.PI / n + 0.32; const far = [p[0] + Math.cos(q) * max * 1.5, p[1] + Math.sin(q) * max * 1.5]; const o = [Math.cos(q - Math.PI / 2), Math.sin(q - Math.PI / 2)]; const s = g.createLinearGradient(p[0], p[1], p[0] + o[0] * 90, p[1] + o[1] * 90); s.addColorStop(0, 'rgba(120,130,150,.42)'); s.addColorStop(0.04, 'rgba(60,66,80,.32)'); s.addColorStop(1, 'rgba(10,11,14,0)'); g.fillStyle = s; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(far[0], far[1]); g.lineTo(far[0] + o[0] * 90, far[1] + o[1] * 90); g.lineTo(p[0] + o[0] * 90, p[1] + o[1] * 90); g.fill() }
  g.restore()
}
export default { id: 'cheese', name: 'say freeze', color: '#7fc4ff', bar: '#0d1722', span: 2.4, stop: 1.6, build }
