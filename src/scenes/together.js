/* T(table)gether. A real round table is the O. Everybody reaches in, the cat wants the word "Nap". */
import { $, view, layer, seg, io, out, back, lerp, clamp, img, RAD } from '../lib.js'
import { state } from '../engine.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'
import { sfx } from '../audio.js'

const P = Norm.POSES
const TOAST = [['Cheers!', 'en'], ['Santé!', 'fr'], ['Prost!', 'de'], ['Salud!', 'es'], ['Kanpai!', 'ja-Latn'], ['Saúde!', 'pt'], ['Skål!', 'da'], ['Cin cin!', 'it'], ['Na zdrowie!', 'pl'], ['Şerefe!', 'tr'], ['Sláinte!', 'ga'], ['Yamas!', 'el-Latn'], ['Proost!', 'nl'], ['Geonbae!', 'ko-Latn']]
/* picture, tip (x, y in the picture), which way the arm points in it, size in table radii */
const ARM = { denim: ['arm-denim.webp', 732, 8, -13.3], red: ['arm-red.webp', 384, 60, -69.7], cup: ['arm-cup.webp', 469, 166, -55.9] }

function build (pin) {
  const page = $('.page', pin); const band = $('.band', pin); const T = $('.t1', pin); const G = $('.t2', pin); const row = [...$('.row', pin).children]; const line = $('.line', pin); const toast = $('.toast', pin); const tap = $('.table', pin); const nap = $('.nap', pin); const word = $('.word', pin); const U = layer(page, 'under', 2, word); const L = layer(page, 'cast', 2, $('.safe', pin)); L.c.style.zIndex = 2
  const pic = n => { const i = img(n); i.load(); return i }; const table = pic('table.webp'); const cat = pic('cat.webp'); const mug = pic('mug.webp'); const arms = Object.fromEntries(Object.entries(ARM).map(([k, a]) => [k, { i: pic(a[0]), x: a[1], y: a[2], a: a[3] }])); Itsy.body.load()
  let c = [0, 0]; let R = 100; let bt = 0; let bh = 1; let hit = -9; let n = -1; let np = [0, 0]
  function size () {
    // T, table, gether: set side by side and centred, like one word
    const W = view.w; const tall = view.tall; bh = band.offsetHeight; bt = band.offsetTop; R = bh * (tall ? 1.04 : 1.22); const a = T.offsetWidth; const b = G.offsetWidth; const x0 = (W - a - b - R * 1.9) / 2
    T.style.left = x0 + 'px'; G.style.left = x0 + a + R * 1.9 + 'px'; c = [x0 + a + R * 0.96, bt + bh / 2]; tap.style.cssText = `left:${c[0] - R}px;top:${c[1] - R}px;width:${R * 2}px;height:${R * 2}px`; toast.style.left = c[0] + 'px'; toast.style.top = c[1] + 'px'
    const q = nap.offsetParent; let x = nap.offsetLeft; let y = nap.offsetTop; for (let e = q; e && e !== page; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop } np = [x + nap.offsetWidth * 0.52, y + nap.offsetHeight * 0.12]
  }
  tap.addEventListener('click', () => { hit = state.t; n = (n + 1) % TOAST.length; toast.textContent = TOAST[n][0]; toast.lang = TOAST[n][1]; toast.classList.remove('go'); void toast.offsetWidth; toast.classList.add('go'); sfx('chime', n % 7) })
  function update (u, t, dt, r) {
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear()
    // a black road crosses the blue, then the page opens from it
    const k1 = io(seg(r, 0, 0.42)); const k2 = io(seg(r, 0.4, 1)); page.style.clipPath = r >= 1 ? 'none' : `inset(${((1 - k2) * bt).toFixed(1)}px ${((1 - k1) * 100).toFixed(2)}% ${((1 - k2) * (H - bt - bh)).toFixed(1)}px 0)`
    const roll = out(seg(u, 0.34, 1.02)); const x = lerp(-R * 1.4, c[0], roll); const hop = t - hit < 0.7 ? Math.sin(seg(t - hit, 0, 0.7) * Math.PI) * Math.exp(-(t - hit) * 2.2) : 0
    const spin = (x - c[0]) / R + t * 0.075 + u * 0.25; const y = c[1]
    // shadow, table
    g.save(); g.translate(x + R * 0.05, y + R * 0.1); g.scale(1, 1); const s = g.createRadialGradient(0, 0, R * 0.72, 0, 0, R * 1.2); s.addColorStop(0, 'rgba(10,8,6,.5)'); s.addColorStop(0.45, 'rgba(10,8,6,.2)'); s.addColorStop(1, 'rgba(10,8,6,0)'); g.fillStyle = s; g.fillRect(-R * 1.3, -R * 1.3, R * 2.6, R * 2.6); g.restore()
    const D = R * 2.28 * (1 + hop * 0.05); if (table.ok) { g.save(); g.translate(x, y); g.rotate(spin); g.drawImage(table, -D / 2, -D / 2, D, D); g.restore() }
    if (roll > 0.02) Itsy.draw(g, { x, y: y - hop * R * 0.2, r: R * 0.17, t, legs: 1, eyes: 1, look: [Math.cos(t * 0.6) * 0.8, Math.sin(t * 0.9) * 0.5], wing: 0, tilt: Math.sin(spin * 2) * 0.2 })
    // hands, from every side that is not lettering
    const list = tall ? [['denim', 69, 0.98, 0, 0.0045], ['red', 116, 0.98, 0.1, 0.0053], ['cup', -24, 0.86, 0.2, 0.0033]] : [['denim', 66, 0.96, 0, 0.0038], ['red', 122, 0.98, 0.1, 0.0034], ['cup', -49, 0.84, 0.2, 0.0034]]
    list.forEach(([k, a, at, d, sz], i) => {
      const q = arms[k]; if (!q.i.ok) return; const e = out(seg(u, 0.98 + d, 1.46 + d)); if (e <= 0) return; const A = a * RAD; const dx = Math.cos(A); const dy = Math.sin(A); const sc = sz * R; const w = Math.sin(t * 1.3 + i * 1.9) * R * 0.03 + hop * R * -0.24; const dist = R * at + (1 - e) * R * 3.2 + w; const X = c[0] - dx * dist; const Y = c[1] - dy * dist
      g.save(); g.translate(X, Y); g.rotate(A - q.a * RAD + Math.sin(t * 0.9 + i) * 0.02); g.scale(sc, sc); g.shadowColor = 'rgba(20,10,6,.38)'; g.shadowBlur = 26; g.shadowOffsetX = 5; g.shadowOffsetY = 16; g.drawImage(q.i, -q.x, -q.y); g.restore()
    })
    // letters
    const l1 = back(seg(u, 0.62, 0.9), 1.2); const l2 = back(seg(u, 0.78, 1.1), 1.2); T.style.transform = `translate3d(0,${(1 - l1) * 130}%,0)`; G.style.transform = `translate3d(0,${(1 - l2) * 130}%,0)`
    // Norm brought his own mug
    const sit = seg(u, 1.02, 1.3); const nh = tall ? Math.min(H * 0.225, W * 0.5) : H * 0.37; const nx = G.offsetLeft + G.offsetWidth * (tall ? 0.7 : 0.76); const cheer = clamp(hop * 2.4); const kick = Math.sin(t * 1.9)
    if (sit > 0) {
      const p = { ...P.sit, headA: lerp(4, -12, cheer), aF: [lerp(38, 118, cheer), lerp(92, 150, cheer)], hF: 'fist', aN: [-26, -8], mouth: cheer > 0.3 ? 'grin' : 'smile', brow: 0.5, lF: [128, 24 + kick * 3, 0], lN: [92, 86, 78 + kick * 12] }; const o = { x: nx, y: bt - nh * 0.04, h: nh, face: -1, stand: false, time: t, suit: 1, line: '#2c0d10', furLine: '#b9a58d', red: '#d3141f', skin: '#fdeee0', feat: '#3a141a' }; const pop = clamp(back(sit, 1.5), 0, 1.15)
      g.save(); g.translate(nx, bt); g.scale(1, pop); g.translate(-nx, -bt); const h = Norm.at(p, 'hF', o); const mw = nh * 0.2; const mh = mw * 452 / 637; if (mug.ok) { g.save(); g.translate(h[0] - mw * 0.3, h[1] + mh * 0.05); g.rotate(-cheer * 0.35); g.scale(1, 1); g.shadowColor = 'rgba(30,14,8,.4)'; g.shadowBlur = 7; g.shadowOffsetY = 3; g.drawImage(mug, -mw / 2, -mh / 2, mw, mh); g.restore() } Norm.draw(g, p, o); g.restore()
      const hs = [h[0] - mw * 0.36, h[1] - mh * 0.6]; g.strokeStyle = 'rgba(40,20,14,.3)'; g.lineCap = 'round'; g.lineWidth = 2; for (let i = 0; i < 2; i++) { g.beginPath(); for (let j = 0; j <= 10; j++) { const b = j / 10; g.lineTo(hs[0] + (i - 0.5) * mw * 0.3 + Math.sin(b * 5 - t * 2.4 + i) * mw * 0.07 * (0.4 + b), hs[1] - b * mh * 0.8) } g.globalAlpha = sit; g.stroke() } g.globalAlpha = 1
    }
    // the black band is also a cat, and the cat has opinions about napping
    const ce = out(seg(u, 1.36, 1.84)); const pat = Math.pow(Math.max(0, Math.sin(t * 1.15)), 8); const f = U.clear(); const low = bt + bh; const sc = (np[1] - low) / 508
    if (ce > 0 && cat.ok) { f.save(); f.beginPath(); f.rect(0, bt + 1, W, H); f.clip(); f.translate(np[0], lerp(low + 100 * sc, np[1], ce) - pat * sc * 34); f.rotate(-pat * 0.04); f.scale(sc, sc); f.drawImage(cat, -64, -662); f.restore() } nap.style.rotate = `${pat * -5 * ce}deg`
    row.forEach((e, i) => { const k = seg(u, 1.18 + i * 0.045, 1.36 + i * 0.045); e.style.opacity = k; e.style.transform = `translate3d(0,${(1 - out(k)) * 26}px,0)` })
    line.style.opacity = seg(u, 1.5, 1.7)
  }
  return { size, update }
}
export default { id: 'together', hold: 4.4, name: 'together', color: '#ffffff', bar: '#ffffff', span: 2.7, stop: 1.95, build }
